# OpenLNRS

An open-source, config-driven scrollytelling engine for presenting a
**Local Nature Recovery Strategy** (LNRS) — the statutory nature-recovery
plan every English county must publish under the Environment Act 2021.

As the reader scrolls through short narrative sections, a synced
[MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) map pans,
zooms and switches layers to match what they're reading. On top of that
familiar "story map" pattern, OpenLNRS adds an **audience gate**: the same
strategy content is reordered and reframed for different readers
(resident, developer, council officer, landowner) instead of being told
from a single planner's-eye view. Scroll triggering is handled by
[Scrollama](https://github.com/russellsamora/scrollama).

No commercial mapping platform, no accounts, no backend — a static build
you can host anywhere.

> **Start here if you're contributing:** [`CONTEXT.md`](CONTEXT.md) is the
> orientation document — what this project is, why it exists, the content
> model, and the locked architecture decisions.

## The demo content is fictional

This repo ships with a synthetic fixture dataset for **Bramblewick, a
made-up county that does not exist**. It is not any real council's LNRS,
and none of its geography, priorities or text is real. It exists so the
engine can be developed and demonstrated without shipping anyone's actual
strategy.

WildStack (the company that builds OpenLNRS) separately runs its own
hosted instance populated with real Berkshire LNRS content. That instance
and its content are **not part of this repository** and never will be —
this repo is the engine plus fixture data only.

## Quick start

Requires Node 20+.

```sh
npm install
npm run dev       # dev server with the Bramblewick fixture
npm run build     # static production build in dist/
npm run preview   # serve the production build locally
```

The build output in `dist/` is fully static and can be dropped onto any
static host (Cloudflare Pages, Netlify, GitHub Pages, nginx…) as-is.

## How it works

Everything the engine renders comes from one JSON config file — by
default `/config.json`, overridable with `?config=<url>`. The config
declares three things:

- **Chapters** — the atomic narrative sections, each with a title, body
  text, an arbitrary tag/code list, and a map state (center, zoom,
  visible layers).
- **Paths** — ordered sequences of chapter references with per-audience
  framing text (hook → bridge → action). Paths *reorder and reframe the
  same chapters*; they don't duplicate content. One `baseline` path is
  the neutral explainer; `audience` paths appear on the entry gate.
  `?path=<id>` deep-links straight past the gate.
- **A region** — name, boundary bbox, and source/attribution info for
  the area the deployment covers.

Full field-by-field documentation:
[`docs/config-schema.md`](docs/config-schema.md), machine-validatable
JSON Schema: [`schema/config.schema.json`](schema/config.schema.json).

## Deploying your own strategy

Replace the contents of `fixtures/` with your own `config.json` and data
files (it's Vite's `publicDir`, served at `/`), or build unchanged and
swap the content files in `dist/` afterwards — the engine has no
region-specific code. Audience-path ordering is a static, hand-curated
list per path by design.

## Repository layout

```
src/            engine code (content-agnostic)
  engine/       config loading, map, scroll wiring, gate, story renderer
  styles/       stylesheet
fixtures/       synthetic Bramblewick demo content (config + GeoJSON)
schema/         JSON Schema for the config format
docs/           schema documentation
```

The `src/` ↔ `fixtures/` boundary is deliberate: engine code never
references fixture content by name, so a real deployment is a content
swap, not a fork.

## Prior art

The single-path mechanics follow the same general shape as
[digidem/maplibre-storymap](https://github.com/digidem/maplibre-storymap)
and Mapbox's storytelling template — config-driven chapters driving a
map. OpenLNRS's addition is the multi-path, audience-gated layer on top.

## License

[Apache 2.0](LICENSE). See also [NOTICE](NOTICE).
