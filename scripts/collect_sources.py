#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = [
#   "lxml==6.0.2",
# ]
# ///
"""Collect and normalize the AI 2040 primary corpus and response threads.

The collector keeps immutable-looking source artifacts (HTML, PDFs, images,
JavaScript, and JSON) alongside analysis-friendly Markdown. It intentionally
does not mirror third-party works cited by AI 2040; those URLs are retained in
the link inventory for later source-by-source analysis.
"""

from __future__ import annotations

import argparse
import copy
import csv
import hashlib
import json
import os
import re
import subprocess
import sys
import time
from collections import deque
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path, PurePosixPath
from typing import Any, Iterable
from urllib.error import HTTPError, URLError
from urllib.parse import quote, unquote, urljoin, urlsplit, urlunsplit
from urllib.request import Request, urlopen
from xml.sax.saxutils import escape as escape_html_text

from lxml import etree, html


ROOT = Path(__file__).resolve().parents[1]
SOURCES = ROOT / "sources"
PRIMARY = SOURCES / "primary"
SITE = PRIMARY / "site"
RAW_SITE = SITE / "raw" / "pages"
EMBEDDED_MD = SITE / "raw" / "embedded-markdown"
SITE_ASSETS = SITE / "assets"
ECON = SITE / "economic-model"
ECON_RAW = ECON / "raw"
ORGANIZATION = PRIMARY / "organization"
RESPONSES = SOURCES / "responses"

SITE_ORIGIN = "https://ai-2040.com"
ORGANIZATION_ABOUT_URL = "https://ai-futures.org/about"
THREAD_URLS = (
    "https://threadreaderapp.com/thread/2075660927001608431.html",
    "https://threadreaderapp.com/thread/2075262321266704769.html",
    "https://threadreaderapp.com/thread/2075300220624085241.html",
)
HN_ITEM_ID = "48848425"
HN_URL = f"https://news.ycombinator.com/item?id={HN_ITEM_ID}"
AUTHORS = (
    "Thomas Larsen",
    "Romeo Dean",
    "Brendan Halstead",
    "Eli Lifland",
    "Ryan Greenblatt",
    "Daniel Kokotajlo",
)
USER_AGENT = "ai-2040-analysis-corpus/1.0 (+local research archive)"

IMAGE_EXTENSIONS = {
    ".avif",
    ".gif",
    ".jpeg",
    ".jpg",
    ".png",
    ".svg",
    ".webp",
}
ECON_ASSET_EXTENSIONS = IMAGE_EXTENSIONS | {
    ".css",
    ".csv",
    ".js",
    ".json",
    ".map",
    ".pdf",
    ".woff",
    ".woff2",
    ".xlsx",
}


def utc_now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def relpath(path: Path) -> str:
    return path.resolve().relative_to(ROOT).as_posix()


def write_text(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text.rstrip() + "\n", encoding="utf-8")


def write_json(path: Path, value: Any) -> None:
    write_text(path, json.dumps(value, ensure_ascii=False, indent=2, sort_keys=True))


def safe_url_path(url_path: str) -> Path:
    """Turn an origin-relative URL path into a traversal-safe local path."""

    parts = []
    for part in PurePosixPath(unquote(url_path)).parts:
        if part in {"/", "", "."}:
            continue
        if part == "..":
            raise ValueError(f"unsafe URL path: {url_path}")
        parts.append(part)
    if not parts:
        raise ValueError(f"URL has no file path: {url_path}")
    return Path(*parts)


def canonical_url(url: str) -> str:
    split = urlsplit(url)
    return urlunsplit((split.scheme, split.netloc, split.path, split.query, ""))


@dataclass
class FetchResult:
    data: bytes
    status: int
    effective_url: str
    headers: dict[str, str]


class Fetcher:
    def __init__(self, collected_at: str) -> None:
        self.collected_at = collected_at
        self.records: list[dict[str, Any]] = []
        self.by_url: dict[str, Path] = {}

    def fetch(
        self,
        url: str,
        destination: Path,
        *,
        optional: bool = False,
        retries: int = 3,
    ) -> FetchResult:
        url = canonical_url(url)
        destination.parent.mkdir(parents=True, exist_ok=True)
        request = Request(
            url,
            headers={
                "Accept-Encoding": "identity",
                "User-Agent": USER_AGENT,
            },
        )

        last_error: Exception | None = None
        for attempt in range(retries):
            try:
                with urlopen(request, timeout=120) as response:
                    data = response.read()
                    status = int(response.status)
                    effective_url = response.geturl()
                    headers = {key.lower(): value for key, value in response.headers.items()}
                break
            except HTTPError as error:
                data = error.read()
                status = int(error.code)
                effective_url = error.geturl()
                headers = {key.lower(): value for key, value in error.headers.items()}
                if status < 500 or attempt == retries - 1:
                    break
                last_error = error
            except (URLError, TimeoutError, ConnectionError) as error:
                last_error = error
                if attempt == retries - 1:
                    if optional:
                        print(f"warning: unable to fetch optional URL {url}: {error}", file=sys.stderr)
                        return FetchResult(b"", 0, url, {})
                    raise
                time.sleep(1.5 * (attempt + 1))
        else:  # pragma: no cover - defensive; the loop always exits above.
            raise RuntimeError(f"unable to fetch {url}: {last_error}")

        destination.write_bytes(data)
        record = {
            "url": url,
            "effective_url": effective_url,
            "status": status,
            "content_type": headers.get("content-type"),
            "content_length": len(data),
            "etag": headers.get("etag"),
            "last_modified": headers.get("last-modified"),
            "retrieved_at": self.collected_at,
            "path": relpath(destination),
            "sha256": sha256_bytes(data),
        }
        self.records.append(record)
        self.by_url[url] = destination

        if not 200 <= status < 300 and not optional:
            raise RuntimeError(f"HTTP {status} while fetching {url}")
        return FetchResult(data, status, effective_url, headers)


def parse_html(data: bytes, base_url: str) -> html.HtmlElement:
    parser = html.HTMLParser(encoding="utf-8", recover=True)
    return html.fromstring(data, parser=parser, base_url=base_url)


def normalized_site_route(href: str, base_url: str) -> str | None:
    url = urljoin(base_url, href)
    split = urlsplit(url)
    if split.hostname not in {"ai-2040.com", "www.ai-2040.com"}:
        return None
    path = split.path or "/"
    if path != "/":
        path = path.rstrip("/")
    return path


def is_site_document(route: str) -> bool:
    if route in {"/", "/about", "/footnotes", "/supplements"}:
        return True
    if not route.startswith("/supplements/"):
        return False
    return Path(route).suffix == ""


def raw_page_path(route: str) -> Path:
    if route == "/":
        return RAW_SITE / "index.html"
    return RAW_SITE / f"{route.strip('/')}.html"


def crawl_site_documents(fetcher: Fetcher) -> dict[str, tuple[bytes, html.HtmlElement]]:
    queue = deque(("/", "/supplements", "/about", "/footnotes"))
    queued = set(queue)
    pages: dict[str, tuple[bytes, html.HtmlElement]] = {}

    while queue:
        route = queue.popleft()
        url = f"{SITE_ORIGIN}{route}"
        result = fetcher.fetch(url, raw_page_path(route))
        tree = parse_html(result.data, url)
        pages[route] = (result.data, tree)

        for href in tree.xpath("//a[@href]/@href"):
            candidate = normalized_site_route(href, url)
            if candidate and is_site_document(candidate) and candidate not in queued:
                queued.add(candidate)
                queue.append(candidate)

        if len(queued) > 100:
            raise RuntimeError("site crawl exceeded the 100-document safety limit")

    return pages


FLIGHT_PUSH_RE = re.compile(r"self\.__next_f\.push\((.*)\)", re.DOTALL)
TEXT_HEADER_RE = re.compile(r"(?:^|\n)([0-9a-f]+):T([0-9a-f]+),$")


def flight_payloads(home_data: bytes) -> list[str]:
    tree = parse_html(home_data, f"{SITE_ORIGIN}/")
    payloads: list[str] = []
    for script in tree.xpath("//script"):
        match = FLIGHT_PUSH_RE.fullmatch(script.text or "")
        if not match:
            continue
        try:
            value = json.loads(match.group(1))
        except json.JSONDecodeError:
            continue
        if len(value) > 1 and isinstance(value[1], str):
            payloads.append(value[1])
    return payloads


def extract_embedded_markdown(home_data: bytes, collected_at: str) -> dict[str, Any]:
    payloads = flight_payloads(home_data)
    records: dict[str, str] = {}
    record_lengths: dict[str, int] = {}

    for index, payload in enumerate(payloads[:-1]):
        match = TEXT_HEADER_RE.search(payload)
        if not match:
            continue
        record_id, declared_hex = match.groups()
        raw = payloads[index + 1]
        declared = int(declared_hex, 16)
        actual = len(raw.encode("utf-8"))
        if actual != declared:
            raise RuntimeError(
                f"React Flight text record ${record_id} has {actual} bytes; expected {declared}"
            )
        records[record_id] = raw
        record_lengths[record_id] = declared

    props: dict[str, Any] | None = None
    for payload in payloads:
        colon = payload.find(":")
        if colon < 1 or not payload[colon + 1 :].startswith("["):
            continue
        try:
            value = json.loads(payload[colon + 1 :])
        except json.JSONDecodeError:
            continue
        if (
            isinstance(value, list)
            and len(value) >= 4
            and isinstance(value[3], dict)
            and "branchData" in value[3]
        ):
            props = value[3]
            break
    if props is None:
        raise RuntimeError("could not find AI 2040 branch metadata in the React Flight payload")

    def resolve_markdown(value: Any) -> str:
        if not isinstance(value, str):
            raise TypeError(f"expected Markdown string/reference, got {type(value).__name__}")
        if value.startswith("$") and value[1:] in records:
            return records[value[1:]]
        return value

    branch_data = props["branchData"]
    nodes = branch_data["nodes"]
    raw_files: dict[str, str] = {}

    def save_raw(source_name: str, markdown: str) -> None:
        if source_name.startswith("/") or ".." in PurePosixPath(source_name).parts:
            raise ValueError(f"unsafe embedded Markdown path: {source_name}")
        destination = EMBEDDED_MD / source_name
        write_text(destination, markdown)
        raw_files[relpath(destination)] = markdown

    for node in nodes.values():
        content = node.get("content", {}).get("markdown")
        source_name = node.get("markdownFile")
        if source_name and content is not None:
            save_raw(source_name, resolve_markdown(content))
        sections = node.get("sections")
        for section in sections if isinstance(sections, list) else []:
            source_name = section.get("markdownFile")
            content = section.get("content", {}).get("markdown")
            if source_name and content is not None:
                save_raw(source_name, resolve_markdown(content))
        footnote_name = node.get("footnotesFile")
        footnotes = node.get("footnotesMarkdown")
        if footnote_name and isinstance(footnotes, str) and footnotes != "$undefined":
            save_raw(footnote_name, resolve_markdown(footnotes))

    perspective_bodies = props.get("perspectiveBodies") or {}
    for perspective, reference in perspective_bodies.items():
        save_raw(f"perspectives/{perspective}.md", resolve_markdown(reference))

    metadata_nodes = copy.deepcopy(nodes)
    for node in metadata_nodes.values():
        node.pop("content", None)
        node.pop("footnotesMarkdown", None)
        if isinstance(node.get("sections"), list):
            for section in node["sections"]:
                section.pop("content", None)
    metadata = {
        "schema_version": 1,
        "source_url": f"{SITE_ORIGIN}/",
        "retrieved_at": collected_at,
        "site_generated_at": branch_data.get("generatedAt"),
        "root_id": branch_data.get("rootId"),
        "nodes": metadata_nodes,
        "perspectives": sorted(perspective_bodies),
        "flight_text_records": record_lengths,
    }
    write_json(EMBEDDED_MD / "branch-map.json", metadata)

    footnote_text = resolve_markdown(nodes[branch_data["rootId"]]["footnotesMarkdown"])
    footnotes = parse_footnote_definitions(footnote_text)

    root = nodes[branch_data["rootId"]]
    plan_a = nodes["plan-a-root"]
    main_parts = [resolve_markdown(root.get("content", {}).get("markdown", ""))]
    root_sections = root.get("sections")
    main_parts.extend(
        resolve_markdown(section["content"]["markdown"])
        for section in (root_sections if isinstance(root_sections, list) else [])
    )
    main_parts.append(resolve_markdown(plan_a.get("content", {}).get("markdown", "")))
    plan_a_sections = plan_a.get("sections")
    main_parts.extend(
        resolve_markdown(section["content"]["markdown"])
        for section in (plan_a_sections if isinstance(plan_a_sections, list) else [])
    )
    main_body = "\n\n".join(part.strip() for part in main_parts if part.strip())
    main_body = append_referenced_footnotes(main_body, footnotes)
    main_document = frontmatter(
        title="AI 2040: Plan A — The Deal",
        authors=list(AUTHORS),
        source_url=f"{SITE_ORIGIN}/",
        retrieved_at=collected_at,
        source_format="Markdown recovered from the site's React Flight payload",
        site_generated_at=branch_data.get("generatedAt"),
    )
    main_document += "# AI 2040: Plan A — The Deal\n\n"
    main_document += ", ".join(AUTHORS) + "\n\n" + main_body
    main_destination = SITE / "main.md"
    write_text(main_destination, localize_markdown(main_document, main_destination))

    plans_dir = SITE / "plans"
    for node_id in ("plan-b-root", "plan-c-root", "plan-d-root", "plan-s-root"):
        node = nodes[node_id]
        body = resolve_markdown(node["content"]["markdown"]).strip()
        body = append_referenced_footnotes(body, footnotes)
        title = f"{node['title']} — {node.get('longSubtitle') or node.get('subtitle')}"
        slug = node_id.removesuffix("-root")
        document = frontmatter(
            title=title,
            source_url=f"{SITE_ORIGIN}/",
            retrieved_at=collected_at,
            source_format="Markdown recovered from the site's React Flight payload",
            site_generated_at=branch_data.get("generatedAt"),
        )
        document += f"# {title}\n\n> {node.get('summary', '').strip()}\n\n{body}"
        destination = plans_dir / f"{slug}.md"
        write_text(destination, localize_markdown(document, destination))

    for perspective, reference in perspective_bodies.items():
        body = append_referenced_footnotes(resolve_markdown(reference).strip(), footnotes)
        title = f"AI 2040: {perspective.title()} Perspective"
        document = frontmatter(
            title=title,
            source_url=f"{SITE_ORIGIN}/",
            retrieved_at=collected_at,
            source_format="Markdown recovered from the site's React Flight payload",
            site_generated_at=branch_data.get("generatedAt"),
        )
        destination = SITE / "perspectives" / f"{perspective}.md"
        write_text(destination, localize_markdown(document + body, destination))

    footnote_document = frontmatter(
        title="AI 2040 Footnotes",
        source_url=f"{SITE_ORIGIN}/footnotes",
        retrieved_at=collected_at,
        source_format="Markdown recovered from the site's React Flight payload",
        site_generated_at=branch_data.get("generatedAt"),
    )
    footnote_destination = SITE / "footnotes.md"
    write_text(
        footnote_destination,
        localize_markdown(footnote_document + "# Footnotes\n\n" + footnote_text, footnote_destination),
    )

    return {
        "props": props,
        "records": records,
        "raw_files": raw_files,
        "all_markdown": list(raw_files.values()),
    }


FOOTNOTE_DEF_RE = re.compile(
    r"(?ms)^\[\^([^\]]+)\]:.*?(?=^\[\^[^\]]+\]:|\Z)"
)
FOOTNOTE_REF_RE = re.compile(r"\[\^([^\]]+)\](?!:)")


def parse_footnote_definitions(markdown: str) -> dict[str, str]:
    return {match.group(1): match.group(0).rstrip() for match in FOOTNOTE_DEF_RE.finditer(markdown)}


def append_referenced_footnotes(body: str, definitions: dict[str, str]) -> str:
    ordered: list[str] = []
    for identifier in FOOTNOTE_REF_RE.findall(body):
        if identifier not in ordered:
            ordered.append(identifier)
    selected = [definitions[identifier] for identifier in ordered if identifier in definitions]
    if not selected:
        return body.rstrip()
    return body.rstrip() + "\n\n" + "\n\n".join(selected)


def yaml_scalar(value: Any) -> str:
    if value is None:
        return "null"
    if isinstance(value, bool):
        return "true" if value else "false"
    return json.dumps(str(value), ensure_ascii=False)


def frontmatter(**fields: Any) -> str:
    lines = ["---"]
    for key, value in fields.items():
        if value is None:
            continue
        if isinstance(value, (list, tuple)):
            lines.append(f"{key}:")
            lines.extend(f"  - {yaml_scalar(item)}" for item in value)
        else:
            lines.append(f"{key}: {yaml_scalar(value)}")
    lines.extend(("---", ""))
    return "\n".join(lines) + "\n"


MARKDOWN_IMAGE_RE = re.compile(
    r"(!\[[^\]]*\]\()(?P<target><[^>]+>|[^\s)]+)(?P<suffix>[^)]*\))"
)
MARKDOWN_LINK_RE = re.compile(
    r"(?<!!)(\[[^\]\n]*\]\()(?P<target><[^>]+>|[^\s)]+)(?P<suffix>[^)]*\))"
)


def localize_markdown_images(markdown: str, destination: Path) -> str:
    """Point first-party Markdown images at the mirrored local asset copy."""

    def replace(match: re.Match[str]) -> str:
        original = match.group("target")
        target = original[1:-1] if original.startswith("<") and original.endswith(">") else original
        url = urljoin(f"{SITE_ORIGIN}/", target)
        split = urlsplit(url)
        if split.hostname not in {"ai-2040.com", "www.ai-2040.com"}:
            return match.group(0)
        if Path(split.path).suffix.lower() not in IMAGE_EXTENSIONS:
            return match.group(0)
        asset = SITE_ASSETS / safe_url_path(split.path)
        local = os.path.relpath(asset, destination.parent).replace(os.sep, "/")
        return match.group(1) + local + match.group("suffix")

    return MARKDOWN_IMAGE_RE.sub(replace, markdown)


def site_route_destination(route: str) -> tuple[Path, str | None] | None:
    if route == "/":
        return SITE / "main.md", None
    if route == "/about":
        return SITE / "about.md", None
    if route == "/footnotes":
        return SITE / "footnotes.md", None
    if route == "/supplements":
        return SITE / "supplements" / "README.md", None
    if route == "/AI-2040.pdf":
        return PRIMARY / "AI-2040.pdf", None
    if route == "/supplements/econ-explorer" or route.startswith("/econ-explorer/"):
        if route == "/econ-explorer/writeup.pdf":
            return ECON_RAW / "writeup.pdf", None
        return ECON / "model-explanation.md", None
    if route == "/model-explanation":
        return ECON / "model-explanation.md", None
    if route.startswith("/model-explanation/"):
        return ECON / "model-explanation.md", route.removeprefix("/model-explanation/")
    if route.startswith("/supplements/") and Path(route).suffix == "":
        return supplement_destination(route), None
    return None


def localize_markdown_links(markdown: str, destination: Path) -> str:
    """Link analysis-ready documents to their local corpus counterparts."""

    def replace(match: re.Match[str]) -> str:
        original = match.group("target")
        target = original[1:-1] if original.startswith("<") and original.endswith(">") else original
        if target.startswith("#"):
            return match.group(0)
        url = urljoin(f"{SITE_ORIGIN}/", target)
        split = urlsplit(url)
        if split.hostname not in {"ai-2040.com", "www.ai-2040.com"}:
            return match.group(0)
        mapped = site_route_destination(split.path)
        if mapped is None:
            return match.group(0)
        local_path, implied_fragment = mapped
        local = os.path.relpath(local_path, destination.parent).replace(os.sep, "/")
        fragment = split.fragment or implied_fragment
        if fragment:
            local += "#" + fragment
        return match.group(1) + local + match.group("suffix")

    return MARKDOWN_LINK_RE.sub(replace, markdown)


def localize_markdown(markdown: str, destination: Path) -> str:
    return localize_markdown_links(localize_markdown_images(markdown, destination), destination)


def replace_element_with_text(element: etree._Element, text: str) -> None:
    parent = element.getparent()
    if parent is None:
        return
    index = parent.index(element)
    tail = element.tail or ""
    if index == 0:
        parent.text = (parent.text or "") + text + tail
    else:
        previous = parent[index - 1]
        previous.tail = (previous.tail or "") + text + tail
    parent.remove(element)


def prepare_fragment(fragment: html.HtmlElement, base_url: str) -> html.HtmlElement:
    clone = copy.deepcopy(fragment)

    for ref in clone.xpath(".//sup[starts-with(@id, 'footnote-')]"):
        identifier = ref.get("id", "").removeprefix("footnote-")
        replace_element_with_text(ref, f"@@FOOTNOTE_{identifier}@@")
    # Supplement prose uses an empty label + checkbox pair for each sidenote
    # reference. Replace the pair before Pandoc can split the surrounding
    # sentence at the form control.
    for ref in clone.xpath(
        ".//label[starts-with(@for, 'sn-') and "
        "contains(concat(' ', normalize-space(@class), ' '), ' sidenote-number ')]"
    ):
        identifier = (ref.get("for") or "").removeprefix("sn-")
        replace_element_with_text(ref, f"@@FOOTNOTE_{identifier}@@")
    for control in clone.xpath(".//input[starts-with(@id, 'sn-')]"):
        control.drop_tree()

    # KaTeX includes both MathML and a visual HTML rendering. Keep the original
    # TeX annotation exactly once and discard the duplicate visual tree.
    for katex in clone.xpath(
        ".//*[contains(concat(' ', normalize-space(@class), ' '), ' katex ') "
        "and not(ancestor::*[contains(concat(' ', normalize-space(@class), ' '), ' katex ')])]"
    ):
        annotations = katex.xpath(".//annotation[@encoding='application/x-tex']")
        if annotations:
            tex = annotations[0].text or ""
            parent = katex.getparent()
            display = bool(
                parent is not None
                and "katex-display" in (parent.get("class") or "").split()
            )
            replace_element_with_text(katex, f"$${tex}$$" if display else f"${tex}$")

    for node in clone.xpath(".//script | .//style | .//template | .//noscript | .//svg | .//canvas"):
        node.drop_tree()
    for node in clone.xpath(
        ".//a[contains(concat(' ', normalize-space(@class), ' '), ' toc-backlink ')]"
        " | .//a[contains(concat(' ', normalize-space(@class), ' '), ' deep-link ')]"
    ):
        node.drop_tree()

    for image in clone.xpath(".//img"):
        source = image.get("data-src") or image.get("src")
        if source:
            image.set("src", urljoin(base_url, source))
    for anchor in clone.xpath(".//a[@href]"):
        href = anchor.get("href") or ""
        if not href.startswith("#"):
            anchor.set("href", urljoin(base_url, href))

    # Presentation attributes cause GFM writers to fall back to raw HTML for
    # otherwise ordinary links and tables. Retain only semantic link/image and
    # table-span attributes.
    for element in clone.iter():
        if not isinstance(element.tag, str):
            continue
        tag = etree.QName(element).localname.lower()
        if tag == "a":
            keep = {"href", "title"}
        elif tag == "img":
            keep = {"src", "alt", "title"}
        elif tag in {"td", "th"}:
            keep = {"colspan", "rowspan"}
        elif tag == "details":
            keep = {"open"}
        else:
            keep = set()
        for attribute in list(element.attrib):
            if attribute not in keep:
                del element.attrib[attribute]

    for control in clone.xpath(".//input | .//select | .//textarea"):
        control.drop_tree()

    # Styling wrappers are abundant in the rendered Next.js output. Unwrap
    # them so Pandoc sees the semantic headings, paragraphs, tables, and lists.
    for node in reversed(clone.xpath(".//button | .//span | .//div")):
        try:
            node.drop_tag()
        except (AssertionError, AttributeError):
            pass
    return clone


def pandoc_fragment(fragment: html.HtmlElement, base_url: str) -> str:
    prepared = prepare_fragment(fragment, base_url)
    if etree.QName(prepared).localname.lower() in {"div", "span"}:
        parts = [escape_html_text(prepared.text or "")]
        parts.extend(etree.tostring(child, encoding="unicode", method="html") for child in prepared)
        source = "".join(parts)
    else:
        source = etree.tostring(prepared, encoding="unicode", method="html")
    process = subprocess.run(
        [
            "pandoc",
            "--from=html",
            "--to=gfm",
            "--wrap=none",
            "--markdown-headings=atx",
            "--strip-comments",
        ],
        input=source,
        text=True,
        capture_output=True,
        check=True,
    )
    markdown = process.stdout.strip()
    markdown = re.sub(r"@@FOOTNOTE_([^@]+)@@", r"[^\1]", markdown)
    return markdown


def markdown_footnote_definition(identifier: str, markdown: str) -> str:
    lines = markdown.strip().splitlines()
    if not lines:
        return f"[^{identifier}]:"
    output = [f"[^{identifier}]: {lines[0]}"]
    output.extend("    " + line if line else "" for line in lines[1:])
    return "\n".join(output)


def page_title(tree: html.HtmlElement) -> str:
    headings = tree.xpath("//main//h1")
    if headings:
        return " ".join(headings[0].text_content().split())
    title = tree.xpath("string(//title)")
    return " ".join(str(title).split())


def page_byline(tree: html.HtmlElement) -> str | None:
    headings = tree.xpath("//main//h3")
    if not headings:
        return None
    return " ".join(headings[0].text_content().split()) or None


def supplement_destination(route: str) -> Path:
    relative = route.removeprefix("/supplements/")
    return SITE / "supplements" / f"{relative}.md"


def convert_site_documents(
    pages: dict[str, tuple[bytes, html.HtmlElement]], collected_at: str
) -> dict[str, dict[str, str | None]]:
    metadata: dict[str, dict[str, str | None]] = {}

    for route, (_, tree) in pages.items():
        if route in {"/", "/footnotes", "/supplements", "/supplements/econ-explorer"}:
            continue
        candidates = tree.xpath(
            "//main//*[contains(concat(' ', normalize-space(@class), ' '), "
            "' supplement-essay-prose ')]"
        )
        if route == "/about" and not candidates:
            candidates = tree.xpath(
                "//main//*[contains(concat(' ', normalize-space(@class), ' '), ' markdown-content ')]"
            )
        if not candidates:
            print(f"warning: no prose content found for {route}", file=sys.stderr)
            continue

        source_url = f"{SITE_ORIGIN}{route}"
        title = page_title(tree)
        byline = page_byline(tree)
        body = pandoc_fragment(candidates[0], source_url)

        definitions: list[str] = []
        for footnote in tree.xpath(
            "//*[contains(concat(' ', normalize-space(@class), ' '), ' essay-footnote ')]"
        ):
            identifier = (footnote.get("id") or "").removeprefix("footnote-")
            clone = copy.deepcopy(footnote)
            labels = clone.xpath("./span[1]")
            if labels:
                labels[0].drop_tree()
            footnote_md = pandoc_fragment(clone, source_url)
            definitions.append(markdown_footnote_definition(identifier, footnote_md))

        if definitions:
            body += "\n\n" + "\n\n".join(definitions)

        destination = SITE / "about.md" if route == "/about" else supplement_destination(route)
        document = frontmatter(
            title=title,
            byline=byline,
            source_url=source_url,
            retrieved_at=collected_at,
            conversion="rendered HTML to GitHub-Flavored Markdown with Pandoc",
        )
        document += f"# {title}\n\n"
        if byline:
            document += f"**Byline:** {byline}\n\n"
        document += body
        write_text(destination, localize_markdown(document, destination))
        metadata[route] = {
            "title": title,
            "byline": byline,
            "path": relpath(destination),
        }

    return metadata


def collect_organization_background(fetcher: Fetcher) -> html.HtmlElement:
    """Archive the publisher's official team biographies for author context."""

    raw_destination = ORGANIZATION / "raw" / "about.html"
    result = fetcher.fetch(ORGANIZATION_ABOUT_URL, raw_destination)
    tree = html.fromstring(result.data, base_url=result.effective_url)
    candidates = tree.xpath("//main//article")
    if not candidates:
        raise RuntimeError("AI Futures Project about page has no article content")

    title = page_title(tree)
    destination = ORGANIZATION / "about.md"
    document = frontmatter(
        title=title,
        source_url=ORGANIZATION_ABOUT_URL,
        retrieved_at=fetcher.collected_at,
        conversion="rendered HTML to GitHub-Flavored Markdown with Pandoc",
    )
    document += f"# {title}\n\n"
    document += pandoc_fragment(candidates[0], ORGANIZATION_ABOUT_URL)
    write_text(destination, document)
    return tree


def image_urls_from_pages(
    pages: dict[str, tuple[bytes, html.HtmlElement]], embedded_markdown: Iterable[str]
) -> set[str]:
    urls: set[str] = set()
    for route, (_, tree) in pages.items():
        base_url = f"{SITE_ORIGIN}{route}"
        refs = tree.xpath("//img/@src | //img/@data-src | //meta[@property='og:image']/@content")
        for ref in refs:
            url = canonical_url(urljoin(base_url, ref))
            split = urlsplit(url)
            if split.hostname in {"ai-2040.com", "www.ai-2040.com"}:
                if Path(split.path).suffix.lower() in IMAGE_EXTENSIONS:
                    urls.add(urlunsplit(("https", "ai-2040.com", split.path, split.query, "")))

    image_re = re.compile(r"!\[[^\]]*\]\(\s*<?([^\s)>]+)>?")
    for markdown in embedded_markdown:
        for ref in image_re.findall(markdown):
            url = canonical_url(urljoin(f"{SITE_ORIGIN}/", ref))
            split = urlsplit(url)
            if split.hostname in {"ai-2040.com", "www.ai-2040.com"}:
                if Path(split.path).suffix.lower() in IMAGE_EXTENSIONS:
                    urls.add(urlunsplit(("https", "ai-2040.com", split.path, split.query, "")))
    return urls


def collect_site_images(fetcher: Fetcher, urls: Iterable[str]) -> None:
    for url in sorted(set(urls)):
        split = urlsplit(url)
        destination = SITE_ASSETS / safe_url_path(split.path)
        if canonical_url(url) in fetcher.by_url:
            continue
        fetcher.fetch(url, destination)


ASSET_REF_RE = re.compile(
    r"(?P<quote>['\"])(?P<url>(?:\.{0,2}/|[A-Za-z0-9_.-]+/)[^'\"]+?"
    r"\.(?:css|csv|js|json|map|pdf|png|jpe?g|svg|webp|woff2?|xlsx)(?:\?[^'\"]*)?)"
    r"(?P=quote)",
    re.IGNORECASE,
)
RUNTIME_FETCH_RE = re.compile(
    r"fetch\(\s*['\"](?P<url>[^'\"]+?\.(?:csv|json|xlsx)(?:\?[^'\"]*)?)['\"]",
    re.IGNORECASE,
)


def probe_status(url: str) -> int:
    request = Request(url, method="HEAD", headers={"User-Agent": USER_AGENT})
    try:
        with urlopen(request, timeout=30) as response:
            return int(response.status)
    except HTTPError as error:
        return int(error.code)
    except (URLError, TimeoutError, ConnectionError):
        return 0


def econ_destination(url: str) -> Path:
    path = urlsplit(url).path
    prefix = "/econ-explorer/"
    if not path.startswith(prefix):
        raise ValueError(f"not an economics explorer asset: {url}")
    relative = path.removeprefix(prefix)
    if relative in {"world", "cost-model", "energy-model", "model-explanation", "scenario-exploration"}:
        relative = "index.html"
    return ECON_RAW / safe_url_path("/" + relative)


def collect_economic_model(fetcher: Fetcher) -> tuple[bytes, html.HtmlElement, list[str]]:
    app_url = f"{SITE_ORIGIN}/econ-explorer/world"
    app_result = fetcher.fetch(app_url, ECON_RAW / "index.html")
    tree = parse_html(app_result.data, app_url)
    queue: deque[str] = deque()
    queued: set[str] = set()
    external_dependencies: set[str] = set()
    runtime_dependencies: dict[str, int] = {}

    refs = tree.xpath("//script[@src]/@src | //link[@href]/@href | //img[@src]/@src")
    refs.extend(tree.xpath("//a[substring(@href, string-length(@href) - 3) = '.pdf']/@href"))
    for ref in refs:
        url = canonical_url(urljoin(app_url, ref))
        split = urlsplit(url)
        if split.hostname in {"ai-2040.com", "www.ai-2040.com"} and split.path.startswith(
            "/econ-explorer/"
        ):
            if Path(split.path).suffix.lower() in ECON_ASSET_EXTENSIONS and url not in queued:
                queued.add(url)
                queue.append(url)
        elif split.scheme in {"http", "https"}:
            external_dependencies.add(url)

    while queue:
        url = queue.popleft()
        result = fetcher.fetch(url, econ_destination(url))
        suffix = Path(urlsplit(url).path).suffix.lower()
        if suffix not in {".css", ".js", ".json"}:
            continue
        text = result.data.decode("utf-8", errors="replace")
        for match in ASSET_REF_RE.finditer(text):
            candidate = canonical_url(urljoin(url, match.group("url")))
            split = urlsplit(candidate)
            if (
                split.hostname in {"ai-2040.com", "www.ai-2040.com"}
                and split.path.startswith("/econ-explorer/")
                and Path(split.path).suffix.lower() in ECON_ASSET_EXTENSIONS
                and candidate not in queued
            ):
                queued.add(candidate)
                queue.append(candidate)
        for match in RUNTIME_FETCH_RE.finditer(text):
            # Window.fetch resolves relative to the document URL, not the JS
            # file URL. Two optional robotics CSVs currently 404 and are
            # silently replaced by hard-coded defaults; record that fact.
            candidate = canonical_url(urljoin(app_url, match.group("url")))
            split = urlsplit(candidate)
            if (
                split.hostname in {"ai-2040.com", "www.ai-2040.com"}
                and split.path.startswith("/econ-explorer/")
                and candidate not in runtime_dependencies
            ):
                status = probe_status(candidate)
                runtime_dependencies[candidate] = status
                if 200 <= status < 300 and candidate not in queued:
                    queued.add(candidate)
                    queue.append(candidate)

    write_json(
        ECON / "external-dependencies.json",
        {
            "source_url": app_url,
            "retrieved_at": fetcher.collected_at,
            "dependencies": sorted(external_dependencies),
        },
    )
    write_json(
        ECON / "runtime-dependencies.json",
        {
            "source_url": app_url,
            "retrieved_at": fetcher.collected_at,
            "dependencies": [
                {
                    "url": url,
                    "observed_status": status,
                    "archived_path": (
                        relpath(fetcher.by_url[url]) if url in fetcher.by_url else None
                    ),
                    "note": (
                        "The application silently falls back to hard-coded defaults on failure."
                        if not 200 <= status < 300
                        else None
                    ),
                }
                for url, status in sorted(runtime_dependencies.items())
            ],
        },
    )
    return app_result.data, tree, sorted(external_dependencies)


def convert_economic_model(tree: html.HtmlElement, collected_at: str) -> None:
    source_url = f"{SITE_ORIGIN}/econ-explorer/world"
    explanation = tree.xpath("//*[@id='tab-model-explanation']")
    if not explanation:
        raise RuntimeError("economic model explanation section is missing")
    body = pandoc_fragment(explanation[0], source_url)
    document = frontmatter(
        title="AI 2040 Economic Growth Explorer — Model Explanation",
        source_url=source_url,
        retrieved_at=collected_at,
        conversion="rendered HTML to GitHub-Flavored Markdown with Pandoc",
    )
    destination = ECON / "model-explanation.md"
    write_text(destination, localize_markdown(document + body, destination))


def status_timestamp(tweet_id: str) -> str:
    """Decode a Twitter/X snowflake timestamp as an ISO-8601 UTC value."""

    milliseconds = (int(tweet_id) >> 22) + 1_288_834_974_657
    return datetime.fromtimestamp(milliseconds / 1000, timezone.utc).isoformat(timespec="milliseconds")


def class_xpath(class_name: str) -> str:
    return f"contains(concat(' ', normalize-space(@class), ' '), ' {class_name} ')"


def response_slug(tree: html.HtmlElement, thread_id: str) -> tuple[str, str, str]:
    handles = tree.xpath(f"//*[${{predicate}}]".replace("${predicate}", class_xpath("screenName")))
    handle = "unknown"
    if handles:
        handle = "".join(handles[0].text_content().split()).lstrip("@")
    names = tree.xpath(f"//h4[{class_xpath('twitter_name')}]")
    name = " ".join(names[0].text_content().split()) if names else handle
    return f"{handle}-{thread_id}", handle, name


def quoted_post_markdown(oembed: dict[str, Any], post_id: str) -> str:
    raw_html = oembed.get("html") or ""
    try:
        fragment = html.fragment_fromstring(raw_html, create_parent="div")
        paragraphs = fragment.xpath(".//p")
        quote_md = pandoc_fragment(paragraphs[0], oembed.get("url") or "https://x.com/") if paragraphs else ""
    except (etree.ParserError, subprocess.CalledProcessError):
        quote_md = ""
    author = oembed.get("author_name") or "Quoted post"
    author_url = oembed.get("author_url")
    heading = f"### {author}"
    if author_url:
        heading = f"### [{author}]({author_url})"
    quoted = "\n".join(f"> {line}" if line else ">" for line in quote_md.splitlines())
    return (
        f"{heading}\n\n"
        f"Published {status_timestamp(post_id)} (timestamp decoded from post ID).\n\n"
        f"{quoted}\n\n"
        f"[Original quoted post]({oembed.get('url')})"
    )


def collect_response(fetcher: Fetcher, thread_url: str) -> dict[str, Any]:
    thread_id_match = re.search(r"/thread/(\d+)\.html", thread_url)
    if not thread_id_match:
        raise ValueError(f"unrecognized Thread Reader URL: {thread_url}")
    thread_id = thread_id_match.group(1)

    temporary = RESPONSES / f"thread-{thread_id}.html"
    result = fetcher.fetch(thread_url, temporary)
    tree = parse_html(result.data, thread_url)
    slug, handle, author = response_slug(tree, thread_id)
    response_dir = RESPONSES / slug
    response_dir.mkdir(parents=True, exist_ok=True)
    source_path = response_dir / "source.html"
    temporary.replace(source_path)
    # The fetch record was created before the author was known; update it to
    # the stable final path after moving the byte-identical source file.
    fetcher.records[-1]["path"] = relpath(source_path)
    fetcher.by_url[canonical_url(thread_url)] = source_path

    tweets = tree.xpath(f"//div[starts-with(@id, 'tweet_') and {class_xpath('allow-preview')}]")
    if not tweets:
        raise RuntimeError(f"no thread posts found in {thread_url}")

    screenshot_urls = tree.xpath("//meta[@property='og:image']/@content")
    if screenshot_urls:
        fetcher.fetch(urljoin(thread_url, screenshot_urls[0]), response_dir / "screenshot.jpg")

    media_map: dict[str, str] = {}
    for media_url in tree.xpath(
        f"//div[starts-with(@id, 'tweet_') and {class_xpath('allow-preview')}]"
        f"//*[ {class_xpath('entity-image')} ]//a[@href]/@href"
    ):
        absolute = canonical_url(urljoin(thread_url, media_url))
        filename = Path(urlsplit(absolute).path).name or "attachment"
        destination = response_dir / "media" / filename
        fetcher.fetch(absolute, destination)
        media_map[absolute] = os.path.relpath(destination, response_dir).replace(os.sep, "/")

    quote_urls: dict[str, str] = {}
    for tweet in tweets:
        for href in tweet.xpath(".//blockquote//a[@href]/@href"):
            match = re.search(r"(?:twitter\.com|x\.com)/([^/]+)/status/(\d+)", href)
            if match:
                quote_urls[match.group(2)] = f"https://x.com/{match.group(1)}/status/{match.group(2)}"

    quoted_sections: list[str] = []
    for post_id, original_url in quote_urls.items():
        endpoint = (
            "https://publish.twitter.com/oembed?omit_script=true&dnt=true&url="
            + quote(original_url, safe="")
        )
        destination = response_dir / "quoted-context" / f"{post_id}.json"
        oembed_result = fetcher.fetch(endpoint, destination, optional=True)
        if oembed_result.status == 200 and oembed_result.data:
            try:
                oembed = json.loads(oembed_result.data)
                quoted_sections.append(quoted_post_markdown(oembed, post_id))
            except json.JSONDecodeError:
                pass

    original_links = tree.xpath(
        f"//div[{class_xpath('thread-info')}]//a[contains(@href, '/status/')]/@href"
    )
    original_thread_url = original_links[0] if original_links else f"https://x.com/{handle}/status/{thread_id}"

    sections: list[str] = []
    tweet_records: list[dict[str, str]] = []
    for index, tweet in enumerate(tweets, start=1):
        post_id = tweet.get("data-tweet") or thread_id
        clone = copy.deepcopy(tweet)
        for permalink in clone.xpath(f".//*[{class_xpath('tw-permalink')}]"):
            permalink.drop_tree()
        markdown = pandoc_fragment(clone, thread_url)
        for absolute, local in media_map.items():
            markdown = markdown.replace(absolute, local)
        post_url = f"https://x.com/{handle}/status/{post_id}"
        timestamp = status_timestamp(post_id)
        sections.append(
            f"## Post {index}\n\n"
            f"Published {timestamp} (timestamp decoded from post ID).\n\n"
            f"{markdown}\n\n"
            f"[Original post]({post_url})"
        )
        tweet_records.append({"post_id": post_id, "published_at": timestamp, "url": post_url})

    title = f"Response to AI 2040 by {author} (@{handle})"
    document = frontmatter(
        title=title,
        author=author,
        handle=f"@{handle}",
        published_at=status_timestamp(thread_id),
        source_url=thread_url,
        original_url=original_thread_url,
        retrieved_at=fetcher.collected_at,
        archive_source="Thread Reader App",
        post_count=len(tweets),
    )
    document += f"# {title}\n\n"
    document += (
        f"Archived from [Thread Reader]({thread_url}); "
        f"[read the root post on X]({original_thread_url}).\n\n"
    )
    document += "\n\n".join(sections)
    if quoted_sections:
        document += "\n\n## Quoted context\n\n" + "\n\n".join(quoted_sections)
    write_text(response_dir / "thread.md", document)

    return {
        "kind": "thread_reader",
        "thread_id": thread_id,
        "author": author,
        "handle": handle,
        "thread_url": thread_url,
        "original_url": original_thread_url,
        "path": relpath(response_dir / "thread.md"),
        "posts": tweet_records,
    }


def collect_hacker_news(fetcher: Fetcher) -> dict[str, Any]:
    response_dir = RESPONSES / f"hacker-news-{HN_ITEM_ID}"
    response_dir.mkdir(parents=True, exist_ok=True)

    page_result = fetcher.fetch(HN_URL, response_dir / "source.html")
    fetcher.fetch(
        f"https://hacker-news.firebaseio.com/v0/item/{HN_ITEM_ID}.json",
        response_dir / "firebase-root.json",
    )
    structured_result = fetcher.fetch(
        f"https://hn.algolia.com/api/v1/items/{HN_ITEM_ID}",
        response_dir / "thread.json",
    )
    story = json.loads(structured_result.data)
    if str(story.get("id")) != HN_ITEM_ID:
        raise RuntimeError("Hacker News structured response has the wrong story ID")

    comment_sections: list[str] = []
    comment_records: list[dict[str, Any]] = []
    outgoing_links: list[dict[str, str]] = []

    def visit(comment: dict[str, Any], depth: int, parent_id: str) -> None:
        comment_id = str(comment.get("id"))
        author = comment.get("author") or "[deleted]"
        created_at = comment.get("created_at") or "unknown"
        raw_text = comment.get("text") or ""
        try:
            fragment = html.fragment_fromstring(raw_text, create_parent="div")
            body = pandoc_fragment(fragment, HN_URL)
            for anchor in fragment.xpath(".//a[@href]"):
                outgoing_links.append(
                    {
                        "target_url": urljoin(HN_URL, anchor.get("href") or ""),
                        "anchor_text": " ".join(anchor.text_content().split()),
                    }
                )
        except etree.ParserError:
            body = raw_text

        comment_url = f"https://news.ycombinator.com/item?id={comment_id}"
        comment_sections.append(
            f"## {author} — comment {comment_id}\n\n"
            f"- Depth: {depth}\n"
            f"- Parent: [{parent_id}](https://news.ycombinator.com/item?id={parent_id})\n"
            f"- Published: {created_at}\n"
            f"- [Permalink]({comment_url})\n\n"
            f"{body}"
        )
        comment_records.append(
            {
                "comment_id": comment_id,
                "author": author,
                "created_at": created_at,
                "depth": depth,
                "parent_id": parent_id,
                "url": comment_url,
            }
        )
        for child in comment.get("children") or []:
            visit(child, depth + 1, comment_id)

    for child in story.get("children") or []:
        visit(child, 0, HN_ITEM_ID)

    title = story.get("title") or "AI 2040: Plan A"
    points = int(story.get("points") or 0)
    document = frontmatter(
        title=f"Hacker News discussion: {title}",
        source_url=HN_URL,
        structured_source=f"https://hn.algolia.com/api/v1/items/{HN_ITEM_ID}",
        retrieved_at=fetcher.collected_at,
        story_author=story.get("author"),
        story_points_at_retrieval=points,
        comment_count=len(comment_records),
    )
    document += (
        f"# Hacker News discussion: {title}\n\n"
        f"Snapshot: **{points} points** and **{len(comment_records)} comments**. "
        f"The raw [Hacker News HTML]({HN_URL}), official Firebase root item, and a "
        f"structured recursive comment tree are retained beside this file. Comment scores "
        f"are not publicly exposed by Hacker News.\n\n"
        + "\n\n".join(comment_sections)
    )
    destination = response_dir / "thread.md"
    write_text(destination, document)

    return {
        "kind": "hacker_news",
        "thread_id": HN_ITEM_ID,
        "author": "Hacker News community",
        "thread_url": HN_URL,
        "original_url": HN_URL,
        "path": relpath(destination),
        "comment_count": len(comment_records),
        "story_points_at_retrieval": points,
        "comments": comment_records,
        "_links": outgoing_links,
        "source_sha256": sha256_bytes(page_result.data),
    }


def anchor_records(
    source_path: str,
    source_url: str,
    region: html.HtmlElement,
) -> Iterable[dict[str, str]]:
    seen: set[tuple[str, str]] = set()
    for anchor in region.xpath(".//a[@href]"):
        href = anchor.get("href") or ""
        target = urljoin(source_url, href)
        text = " ".join(anchor.text_content().split())
        key = (target, text)
        if key in seen:
            continue
        seen.add(key)
        split = urlsplit(target)
        kind = "internal" if split.hostname in {"ai-2040.com", "www.ai-2040.com"} else "external"
        yield {
            "source_path": source_path,
            "source_url": source_url,
            "target_url": target,
            "anchor_text": text,
            "kind": kind,
        }


def write_link_inventory(
    pages: dict[str, tuple[bytes, html.HtmlElement]],
    econ_tree: html.HtmlElement,
    organization_tree: html.HtmlElement,
    response_records: list[dict[str, Any]],
) -> None:
    rows: list[dict[str, str]] = []
    for route, (_, tree) in pages.items():
        source_url = f"{SITE_ORIGIN}{route}"
        regions = tree.xpath(
            "//main//*[contains(concat(' ', normalize-space(@class), ' '), ' supplement-essay-prose ')]"
        )
        if route == "/":
            regions = tree.xpath("//body/div[1]")
        elif route in {"/about", "/footnotes"} and not regions:
            regions = tree.xpath("//main | //*[contains(concat(' ', normalize-space(@class), ' '), ' markdown-content ')][1]")
        if not regions:
            continue
        rows.extend(anchor_records(relpath(raw_page_path(route)), source_url, regions[0]))

    explanation = econ_tree.xpath("//*[@id='tab-model-explanation']")
    if explanation:
        rows.extend(
            anchor_records(
                relpath(ECON / "model-explanation.md"),
                f"{SITE_ORIGIN}/econ-explorer/world",
                explanation[0],
            )
        )

    organization_regions = organization_tree.xpath("//main//article")
    if organization_regions:
        rows.extend(
            anchor_records(
                relpath(ORGANIZATION / "about.md"),
                ORGANIZATION_ABOUT_URL,
                organization_regions[0],
            )
        )

    # Thread Markdown retains the important response links. Add the two source
    # URLs explicitly here; tweet-level quoted links are already represented in
    # the raw response pages and generated Markdown.
    for response in response_records:
        rows.append(
            {
                "source_path": response["path"],
                "source_url": response["thread_url"],
                "target_url": response["original_url"],
                "anchor_text": "Original root post on X",
                "kind": "external",
            }
        )
        for link in response.get("_links", []):
            split = urlsplit(link["target_url"])
            rows.append(
                {
                    "source_path": response["path"],
                    "source_url": response["thread_url"],
                    "target_url": link["target_url"],
                    "anchor_text": link["anchor_text"],
                    "kind": (
                        "internal"
                        if split.hostname == "news.ycombinator.com"
                        else "external"
                    ),
                }
            )

    rows.sort(key=lambda row: (row["source_path"], row["target_url"], row["anchor_text"]))
    destination = SOURCES / "link-inventory.csv"
    destination.parent.mkdir(parents=True, exist_ok=True)
    with destination.open("w", encoding="utf-8", newline="") as file:
        writer = csv.DictWriter(
            file,
            fieldnames=("source_path", "source_url", "target_url", "anchor_text", "kind"),
        )
        writer.writeheader()
        writer.writerows(rows)


def write_supplement_index(
    pages: dict[str, tuple[bytes, html.HtmlElement]],
    metadata: dict[str, dict[str, str | None]],
) -> None:
    home_tree = pages["/"][1]
    ordered_routes: list[str] = []
    for href in home_tree.xpath("//a[@href]/@href"):
        route = normalized_site_route(href, f"{SITE_ORIGIN}/")
        if route and route.startswith("/supplements/") and route not in ordered_routes:
            ordered_routes.append(route)
    extra = "/supplements/verification-plan/get-involved"
    if extra in metadata and extra not in ordered_routes:
        verification_index = ordered_routes.index("/supplements/verification-plan") + 1
        ordered_routes.insert(verification_index, extra)

    lines = [
        "# AI 2040 supplements",
        "",
        "Markdown conversions retain the complete rendered prose and local footnotes; raw HTML is under `../raw/pages/`.",
        "",
    ]
    for route in ordered_routes:
        if route == "/supplements/econ-explorer":
            lines.append("- [Economic Growth Explorer](../economic-model/model-explanation.md) — model explanation, executable source, and technical writeup")
            continue
        item = metadata.get(route)
        if not item:
            continue
        destination = ROOT / str(item["path"])
        link = os.path.relpath(destination, SITE / "supplements").replace(os.sep, "/")
        byline = f" — {item['byline']}" if item.get("byline") else ""
        lines.append(f"- [{item['title']}]({link}){byline}")
    write_text(SITE / "supplements" / "README.md", "\n".join(lines))


def write_fetch_log(fetcher: Fetcher, response_records: list[dict[str, Any]]) -> None:
    records = sorted(fetcher.records, key=lambda record: (record["path"], record["url"]))
    write_json(
        SOURCES / "fetch-log.json",
        {
            "schema_version": 1,
            "collected_at": fetcher.collected_at,
            "user_agent": USER_AGENT,
            "records": records,
            "responses": [
                {key: value for key, value in response.items() if not key.startswith("_")}
                for response in response_records
            ],
        },
    )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--collected-at",
        help="Override the collection timestamp (ISO-8601); intended for reproducibility tests.",
    )
    args = parser.parse_args()

    collected_at = args.collected_at or utc_now()
    fetcher = Fetcher(collected_at)
    SOURCES.mkdir(parents=True, exist_ok=True)

    print("Collecting AI 2040 site documents...")
    pages = crawl_site_documents(fetcher)
    if "/" not in pages:
        raise RuntimeError("homepage was not collected")

    print("Recovering the site's embedded Markdown...")
    embedded = extract_embedded_markdown(pages["/"][0], collected_at)

    print("Converting supplements to Markdown...")
    supplement_metadata = convert_site_documents(pages, collected_at)
    write_supplement_index(pages, supplement_metadata)

    print("Downloading the published AI 2040 PDF...")
    fetcher.fetch(f"{SITE_ORIGIN}/AI-2040.pdf", PRIMARY / "AI-2040.pdf")

    print("Mirroring first-party page images...")
    collect_site_images(fetcher, image_urls_from_pages(pages, embedded["all_markdown"]))

    print("Mirroring the Economic Growth Explorer and model source...")
    _, econ_tree, _ = collect_economic_model(fetcher)
    convert_economic_model(econ_tree, collected_at)

    print("Collecting official AI Futures Project team biographies...")
    organization_tree = collect_organization_background(fetcher)

    print("Collecting response threads and quoted context...")
    response_records = [collect_response(fetcher, url) for url in THREAD_URLS]
    response_records.append(collect_hacker_news(fetcher))

    write_link_inventory(pages, econ_tree, organization_tree, response_records)
    write_fetch_log(fetcher, response_records)

    print(
        f"Collected {len(pages)} site pages, {len(fetcher.records)} fetched artifacts, "
        f"and {len(response_records)} response threads."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
