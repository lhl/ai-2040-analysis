#!/usr/bin/env python3
"""Validate corpus completeness, checksums, formats, and response identity."""

from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCES = ROOT / "sources"

EXPECTED_SUPPLEMENTS = {
    "ai-for-epistemics.md",
    "alignment-roadmap.md",
    "capability-scaling-strategy.md",
    "comparing-possible-plans.md",
    "compute-supplement.md",
    "covert-ai-projects.md",
    "deal-decline.md",
    "economics-of-plan-a.md",
    "faq.md",
    "how-plan-a-solves-our-5-biggest-problems.md",
    "plan-a-assumptions.md",
    "security-in-plan-a.md",
    "space-governance-plan.md",
    "takeoff-supplement.md",
    "transparency-plan.md",
    "verification-plan.md",
    "get-involved.md",
}
EXPECTED_RESPONSES = {
    "2075660927001608431": 2,
    "2075262321266704769": 1,
    "2075300220624085241": 1,
    "2075669401185997198": 1,
}
EXPECTED_HN_ITEM = "48848425"
EXPECTED_HN_COMMENTS_MINIMUM = 210


def digest(path: Path) -> str:
    value = hashlib.sha256()
    with path.open("rb") as file:
        for chunk in iter(lambda: file.read(1024 * 1024), b""):
            value.update(chunk)
    return value.hexdigest()


def fail(errors: list[str], message: str) -> None:
    errors.append(message)


def main() -> int:
    errors: list[str] = []
    manifest_path = SOURCES / "manifest.json"
    fetch_log_path = SOURCES / "fetch-log.json"
    if not manifest_path.exists() or not fetch_log_path.exists():
        print("manifest or fetch log is missing", file=sys.stderr)
        return 1

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    fetch_log = json.loads(fetch_log_path.read_text(encoding="utf-8"))

    for record in manifest["files"]:
        path = ROOT / record["path"]
        if not path.exists():
            fail(errors, f"manifest path is missing: {record['path']}")
            continue
        if path.stat().st_size != record["bytes"]:
            fail(errors, f"size mismatch: {record['path']}")
        if digest(path) != record["sha256"]:
            fail(errors, f"checksum mismatch: {record['path']}")

    for record in fetch_log["records"]:
        if not 200 <= record["status"] < 300:
            fail(errors, f"non-successful fetch {record['status']}: {record['url']}")
        path = ROOT / record["path"]
        if not path.exists():
            fail(errors, f"fetched artifact missing: {record['path']}")
        elif digest(path) != record["sha256"]:
            fail(errors, f"fetched artifact changed: {record['path']}")

    primary_pdf = SOURCES / "primary/AI-2040.pdf"
    model_pdf = SOURCES / "primary/site/economic-model/raw/writeup.pdf"
    for path, minimum in ((primary_pdf, 10_000_000), (model_pdf, 100_000)):
        if not path.exists() or path.stat().st_size < minimum:
            fail(errors, f"PDF is absent or unexpectedly small: {path.relative_to(ROOT)}")
        elif not path.read_bytes().startswith(b"%PDF-"):
            fail(errors, f"not a PDF: {path.relative_to(ROOT)}")

    main_md = SOURCES / "primary/site/main.md"
    pdf_md = SOURCES / "primary/AI-2040-pdf.md"
    if len(main_md.read_text(encoding="utf-8").split()) < 25_000:
        fail(errors, "site-derived main Markdown is unexpectedly short")
    if len(pdf_md.read_text(encoding="utf-8").split()) < 25_000:
        fail(errors, "PDF-derived main Markdown is unexpectedly short")

    organization_about = SOURCES / "primary/organization/about.md"
    if not organization_about.exists():
        fail(errors, "official AI Futures Project team biographies are missing")
    else:
        organization_text = organization_about.read_text(encoding="utf-8")
        for author in (
            "Thomas Larsen",
            "Daniel Kokotajlo",
            "Eli Lifland",
            "Romeo Dean",
            "Brendan Halstead",
        ):
            if author not in organization_text:
                fail(errors, f"official team biography missing author: {author}")

    supplement_dir = SOURCES / "primary/site/supplements"
    actual_supplements = {path.name for path in supplement_dir.rglob("*.md")}
    missing_supplements = EXPECTED_SUPPLEMENTS - actual_supplements
    if missing_supplements:
        fail(errors, f"missing supplements: {sorted(missing_supplements)}")
    for path in supplement_dir.rglob("*.md"):
        if path.name == "README.md":
            continue
        text = path.read_text(encoding="utf-8")
        references = set(re.findall(r"(?m)\[\^([^\]]+)\](?!:)", text))
        definitions = set(re.findall(r"(?m)^\[\^([^\]]+)\]:", text))
        if references != definitions:
            fail(
                errors,
                f"footnote mismatch in {path.relative_to(ROOT)}: "
                f"missing={sorted(references - definitions)}, unused={sorted(definitions - references)}",
            )

    response_meta = {item["thread_id"]: item for item in fetch_log["responses"]}
    for thread_id, expected_posts in EXPECTED_RESPONSES.items():
        response = response_meta.get(thread_id)
        if not response:
            fail(errors, f"response thread is missing: {thread_id}")
            continue
        if len(response["posts"]) != expected_posts:
            fail(
                errors,
                f"response {thread_id} has {len(response['posts'])} posts; expected {expected_posts}",
            )
        path = ROOT / response["path"]
        text = path.read_text(encoding="utf-8")
        if thread_id not in text or response["original_url"] not in text:
            fail(errors, f"response provenance missing from {response['path']}")

    hn_response = response_meta.get(EXPECTED_HN_ITEM)
    if not hn_response:
        fail(errors, f"Hacker News discussion is missing: {EXPECTED_HN_ITEM}")
    else:
        if int(hn_response.get("comment_count") or 0) < EXPECTED_HN_COMMENTS_MINIMUM:
            fail(
                errors,
                f"Hacker News discussion has {hn_response.get('comment_count')} comments; "
                f"expected at least {EXPECTED_HN_COMMENTS_MINIMUM}",
            )
        hn_dir = (ROOT / hn_response["path"]).parent
        for filename in ("source.html", "firebase-root.json", "thread.json", "thread.md"):
            if not (hn_dir / filename).exists():
                fail(errors, f"Hacker News artifact is missing: {(hn_dir / filename).relative_to(ROOT)}")

    # Every generated prose document should carry a source URL in frontmatter.
    for path in SOURCES.glob("primary/**/*.md"):
        if "/raw/" in path.as_posix() or path.name == "README.md":
            continue
        prefix = path.read_text(encoding="utf-8")[:1500]
        if not re.search(r"(?m)^source_url:", prefix):
            fail(errors, f"source_url metadata missing: {path.relative_to(ROOT)}")

    image_re = re.compile(r"!\[[^\]]*\]\((?P<target><[^>]+>|[^\s)]+)")
    for path in (SOURCES / "primary").rglob("*.md"):
        if "/raw/" in path.as_posix():
            continue
        for match in image_re.finditer(path.read_text(encoding="utf-8")):
            target = match.group("target").strip("<>")
            split_target = target.split("#", 1)[0]
            if re.match(r"^[a-z][a-z0-9+.-]*:", split_target, re.IGNORECASE):
                if split_target.startswith(("https://ai-2040.com/", "https://www.ai-2040.com/")):
                    fail(errors, f"first-party image was not localized in {path.relative_to(ROOT)}: {target}")
                continue
            if split_target.startswith("/"):
                fail(errors, f"root-relative image remains in {path.relative_to(ROOT)}: {target}")
                continue
            image_path = (path.parent / split_target).resolve()
            if not image_path.exists():
                fail(errors, f"local image is missing in {path.relative_to(ROOT)}: {target}")

    if errors:
        print("Corpus validation failed:", file=sys.stderr)
        for error in errors:
            print(f"- {error}", file=sys.stderr)
        return 1

    print(
        f"Corpus valid: {manifest['file_count']} files, "
        f"{len(fetch_log['records'])} fetched artifacts, "
        f"{len(EXPECTED_SUPPLEMENTS)} supplement documents, "
        f"{len(fetch_log['responses'])} response discussions."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
