# AI 2040 analysis corpus

This repository is a provenance-first snapshot of the AI Futures Project's **AI 2040: Plan A** release and an initial set of public responses. The current source snapshot was collected on **2026-07-11 at 06:00:49 UTC** and is accompanied by an executive synthesis and critical analysis.

## Start here

- [Executive summary and critical analysis](SUMMARY.md) — what Plan A proposes, its timeline, authors and methodology, load-bearing assumptions, strongest criticisms, and bottom-line assessment.
- [Reality Check](REALITY-CHECK.md) — a three-stage, claim-level audit separating facts, forecasts, assumptions, rhetoric, and recommendations; includes read-only reuse of prior Reality Check evidence, disconfirming searches, calibrated credences, and an intentionally unregistered YAML artifact.
- [Site-derived Plan A Markdown](sources/primary/site/main.md) — 38,000+ words recovered from the site's own embedded Markdown, with footnotes and local figures. This is the preferred text for quoting and analysis.
- [Published 70-page PDF](sources/primary/AI-2040.pdf) and [layout-aware PDF conversion](sources/primary/AI-2040-pdf.md) — the independent conversion includes extracted figures and is useful for checking the printed artifact and pagination.
- [Supplements index](sources/primary/site/supplements/README.md) — 16 menu-listed prose supplements plus the separate verification “Get Involved” document. The menu's 17th item is the executable Economic Growth Explorer below.
- [Economic Growth Explorer explanation](sources/primary/site/economic-model/model-explanation.md), [26-page technical writeup conversion](sources/primary/site/economic-model/model-writeup.md), and [raw model application](sources/primary/site/economic-model/raw/index.html) — including first-party JavaScript, parameter files, styles, fonts, the original technical PDF, and the live default-scenario CSV.
- Alternative branches: [Plan B](sources/primary/site/plans/plan-b.md), [Plan C](sources/primary/site/plans/plan-c.md), [Plan D](sources/primary/site/plans/plan-d.md), and [Plan S](sources/primary/site/plans/plan-s.md).
- Alternate narratives: [Public perspective](sources/primary/site/perspectives/public.md) and [Insider perspective](sources/primary/site/perspectives/insider.md).
- [AI 2040 release credits](sources/primary/site/about.md) and [official AI Futures Project team biographies](sources/primary/organization/about.md).

The seeded response set is:

- [Timothy B. Lee / @binarybits](sources/responses/binarybits-2075660927001608431/thread.md) — two posts on the “epistemic chasm” over superintelligence.
- [0.005 Seconds / @seconds_0](sources/responses/seconds_0-2075262321266704769/thread.md) — one post arguing that Plan D is the only real plan and Plan C the likely outcome.
- [Anton Leicht / @anton_d_leicht](sources/responses/anton_d_leicht-2075300220624085241/thread.md) — one post questioning when the scenario expects political disbelief to be suspended.
- [Joshua Saxe / @joshua_saxe](sources/responses/joshua_saxe-2075669401185997198/thread.md) — one long post challenging the scenario's epistemic strategy (METR-trend extrapolation, unexplained labor-market persistence, and the absence of visible agent-misalignment damage), together with Ramez Naam's endorsing quote-tweet asking for "more than lines on graphs" before extraordinary policy.
- [Hacker News item 48848425](sources/responses/hacker-news-48848425/thread.md) — a structured snapshot of 211 comments from 133 accounts, captured when the story had 212 points; individual HN comment scores are not exposed.

Each Thread Reader response directory contains the normalized thread, original HTML, a screenshot, downloaded attached media where present, original X post links, exact timestamps decoded from post IDs, and archived X oEmbed JSON for quoted context. The Hacker News directory retains the original page, official Firebase root, recursive Algolia comment tree, and normalized Markdown with author, time, depth, parent, and permalink for each visible structured comment. The Joshua Saxe directory has different provenance: X's public syndication API truncates long-form posts, so the root post's full text was supplied by the repository owner and archived beside the syndication JSON that verifies the post's identity, author, timestamp, and opening text — and that contains the complete text of the Naam quote-tweet.

## What was captured

The live site has no usable sitemap or `robots.txt`; both paths returned its 404 document. The collector therefore followed the release's rendered navigation and in-scope internal links. The resulting corpus contains:

- 22 first-party HTML documents: the main scenario, supplement index, 17 menu entries, About, footnotes, and the extra verification document;
- exact embedded source Markdown for Plan A, Plans B/C/D/S, both alternate perspectives, and the shared footnotes;
- 61 first-party site images, including figures referenced only by the embedded Markdown;
- the published AI 2040 PDF and the economics model's original technical PDF, both converted with layout-aware text and image extraction;
- 90 files from the executable economics model, including its live runtime CSV;
- official AI Futures Project organizational and team-background material;
- four X response threads with 6 total posts (one thread's root text owner-supplied and verified against X syndication metadata), plus the 211-comment Hacker News discussion;
- 189 fetched artifacts and 323 total fetched or derived source files (including the source-corpus guide).

See [fetch-log.json](sources/fetch-log.json) for URL-level retrieval metadata and hashes, [manifest.json](sources/manifest.json) for every local file's SHA-256 digest, and [link-inventory.csv](sources/link-inventory.csv) for the outgoing citation surface.

## Corpus layout

```text
sources/
├── primary/
│   ├── AI-2040.pdf                 # canonical published PDF
│   ├── AI-2040-pdf.md              # independent PDF extraction
│   ├── pdf-images/                 # figures extracted from the PDF
│   ├── organization/               # official publisher/team background
│   └── site/
│       ├── main.md                 # analysis-ready Plan A text
│       ├── plans/                  # B, C, D, S branches
│       ├── perspectives/           # public and insider narratives
│       ├── supplements/            # normalized prose + reconstructed footnotes
│       ├── economic-model/         # docs, technical PDF conversion, executable source
│       ├── assets/                 # mirrored first-party figures
│       └── raw/                    # original HTML and exact embedded Markdown segments
├── responses/                      # normalized threads + raw evidence
├── fetch-log.json                  # HTTP provenance and source checksums
├── link-inventory.csv              # outgoing references for later source collection
└── manifest.json                   # checksums for the complete local corpus
```

## Conversion and provenance notes

- The main scenario's source Markdown is serialized in the homepage's Next.js React Flight payload. The collector verifies every recovered record against its declared byte length before writing both the untouched segments under `site/raw/embedded-markdown/` and the assembled analysis documents. The captured branch data reports generation at `2026-07-11T02:17:43.474Z`.
- The site does not expose the supplement `.md` files directly. Supplement Markdown is therefore converted from the fully rendered HTML. KaTeX is restored from its original TeX annotations, decorative layout wrappers are removed, all 219 sidenote references are rebuilt as Markdown footnotes, and first-party images are pointed at local copies. Raw HTML remains available for audit.
- `AI-2040-pdf.md` is deliberately independent of the site extraction. The PDF's multi-column margin notes and decorative typography can still produce ordering or line-end-hyphenation artifacts, which is why `site/main.md` is preferred for textual work.
- The economics app's source attempts three runtime CSV loads. `default_scenario.csv` returned 200 and is archived. `category_params.csv` and `fte_params.csv` returned 404 at collection time; the application catches those failures and uses its embedded hard-coded defaults. The observed statuses are in [runtime-dependencies.json](sources/primary/site/economic-model/runtime-dependencies.json).
- Thread Reader is the archival source for the response text, not the X API. Original X URLs, raw unroll HTML, screenshots, media, and X oEmbed snapshots make that provenance explicit.
- Third-party works cited by AI 2040 were not bulk-mirrored in this preparation pass. Their URLs and anchor text are retained in `link-inventory.csv` for targeted collection during the claim-analysis stage.

## Refresh and validate

The refresh requires `uv`, `pandoc`, and network access. Python dependencies are pinned inline in the scripts.

```bash
make refresh
```

The pipeline performs the bounded crawl, conversions, checksum build, and validation. To run stages separately:

```bash
make collect
make convert
make manifest
make validate
```

Validation checks fetched hashes and HTTP statuses, PDF signatures and minimum sizes, expected document/thread counts, supplement footnote closure, frontmatter provenance, and every local Markdown image reference.
