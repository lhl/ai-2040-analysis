#!/usr/bin/env python3
"""Build a deterministic SHA-256 inventory for every collected source file."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCES = ROOT / "sources"
MANIFEST = SOURCES / "manifest.json"


def digest(path: Path) -> str:
    value = hashlib.sha256()
    with path.open("rb") as file:
        for chunk in iter(lambda: file.read(1024 * 1024), b""):
            value.update(chunk)
    return value.hexdigest()


def main() -> int:
    fetch_log_path = SOURCES / "fetch-log.json"
    fetch_log = json.loads(fetch_log_path.read_text(encoding="utf-8"))
    fetched_by_path = {record["path"]: record for record in fetch_log["records"]}

    files = []
    for path in sorted(SOURCES.rglob("*")):
        if not path.is_file() or path == MANIFEST:
            continue
        relative = path.relative_to(ROOT).as_posix()
        fetched = fetched_by_path.get(relative)
        record = {
            "path": relative,
            "bytes": path.stat().st_size,
            "sha256": digest(path),
            "kind": "fetched" if fetched else "derived",
        }
        if fetched:
            record["source_url"] = fetched["url"]
            record["retrieved_at"] = fetched["retrieved_at"]
        files.append(record)

    manifest = {
        "schema_version": 1,
        "collected_at": fetch_log["collected_at"],
        "file_count": len(files),
        "files": files,
    }
    MANIFEST.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2, sort_keys=True) + "\n",
        encoding="utf-8",
    )
    print(f"wrote {MANIFEST.relative_to(ROOT)} with {len(files)} files")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
