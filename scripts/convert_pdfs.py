#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = [
#   "pymupdf4llm==1.28.0",
# ]
# ///
"""Convert the two first-party AI 2040 PDFs to layout-aware Markdown."""

from __future__ import annotations

import argparse
import importlib.metadata
import json
import os
from datetime import datetime, timezone
from pathlib import Path

import pymupdf4llm


ROOT = Path(__file__).resolve().parents[1]


def utc_now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def yaml_scalar(value: str) -> str:
    return json.dumps(value, ensure_ascii=False)


def frontmatter(fields: dict[str, str]) -> str:
    lines = ["---"]
    lines.extend(f"{key}: {yaml_scalar(value)}" for key, value in fields.items())
    lines.extend(("---", ""))
    return "\n".join(lines) + "\n"


def convert(
    source: Path,
    destination: Path,
    image_directory: Path,
    *,
    title: str,
    source_url: str,
    converted_at: str,
) -> None:
    if not source.exists():
        raise FileNotFoundError(f"source PDF is missing: {source}")
    destination.parent.mkdir(parents=True, exist_ok=True)
    image_directory.mkdir(parents=True, exist_ok=True)

    markdown = pymupdf4llm.to_markdown(
        str(source),
        write_images=True,
        image_path=str(image_directory.resolve()),
        image_format="png",
        dpi=150,
        show_progress=True,
    )

    # pymupdf4llm emits the path it was given. Make image references portable
    # relative to the generated Markdown rather than tied to this checkout.
    relative_images = os.path.relpath(image_directory, destination.parent).replace(os.sep, "/")
    emitted_prefixes = {
        str(image_directory.resolve()).replace(os.sep, "/"),
        str(image_directory).replace(os.sep, "/"),
        os.path.relpath(image_directory, Path.cwd()).replace(os.sep, "/"),
    }
    for prefix in sorted(emitted_prefixes, key=len, reverse=True):
        markdown = markdown.replace(prefix.rstrip("/") + "/", relative_images.rstrip("/") + "/")

    version = importlib.metadata.version("pymupdf4llm")
    header = frontmatter(
        {
            "title": title,
            "source_pdf": os.path.relpath(source, destination.parent).replace(os.sep, "/"),
            "source_url": source_url,
            "converted_at": converted_at,
            "converter": f"pymupdf4llm {version}",
            "conversion_mode": "layout-aware text and image extraction at 150 DPI",
        }
    )
    note = (
        "> **Conversion note:** This is an independent extraction of the published PDF. "
        "Multi-column footnotes, decorative labels, and line-end hyphenation can be imperfect. "
        "Use the site-derived Markdown for textual analysis and this file for PDF/page-layout checks.\n\n"
    )
    destination.write_text(header + note + markdown.rstrip() + "\n", encoding="utf-8")
    print(f"converted {source.relative_to(ROOT)} -> {destination.relative_to(ROOT)}")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--converted-at",
        help="Override the conversion timestamp (ISO-8601); intended for reproducibility tests.",
    )
    args = parser.parse_args()
    converted_at = args.converted_at or utc_now()

    jobs = (
        {
            "source": ROOT / "sources/primary/AI-2040.pdf",
            "destination": ROOT / "sources/primary/AI-2040-pdf.md",
            "image_directory": ROOT / "sources/primary/pdf-images",
            "title": "AI 2040: Plan A — PDF conversion",
            "source_url": "https://ai-2040.com/AI-2040.pdf",
        },
        {
            "source": ROOT / "sources/primary/site/economic-model/raw/writeup.pdf",
            "destination": ROOT / "sources/primary/site/economic-model/model-writeup.md",
            "image_directory": ROOT
            / "sources/primary/site/economic-model/model-writeup-images",
            "title": "AI 2040 Economic Growth Explorer — Technical Model Writeup",
            "source_url": "https://ai-2040.com/econ-explorer/writeup.pdf",
        },
    )
    for job in jobs:
        convert(**job, converted_at=converted_at)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
