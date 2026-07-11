.PHONY: collect convert manifest validate refresh

collect:
	uv run scripts/collect_sources.py

convert:
	uv run scripts/convert_pdfs.py

manifest:
	python3 scripts/build_manifest.py

validate:
	python3 scripts/validate_corpus.py

refresh: collect convert manifest validate
