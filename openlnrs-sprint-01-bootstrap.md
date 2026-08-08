---
name: openlnrs-sprint-01-bootstrap
description: >
  Sprint 1 for OpenLNRS — repo bootstrap through a working, demo-able
  scrollytelling engine against fixture data. Produced by the WildStack
  design layer (Claude project) on 8 August 2026. Covers Phase 0 of the
  OpenLNRS Feature Roadmap (Confluence page 51707916) only. Do not attempt
  Phase 1 (Berkshire content), Phase 2 (geocoding/hosting), or Phase 3
  (public launch) items in this sprint — see "Explicitly out of scope"
  below and the Follow-Up Sprints section at the end.
---

# OpenLNRS — Sprint 1: Repo Bootstrap

## Sprint Context

**Repo:** `OpenLNRS`, WildStack's usual GitHub account/org, currently
blank and private. Licence: Apache 2.0 (Decision 046).

**What this sprint is:** get from a blank repo to a working local demo —
a scrollytelling site that renders config-driven "chapters" on a MapLibre
map with Scrollama-driven scroll triggers, an audience-gate entry screen,
and a manually-curated (not score-driven) reordering per audience — all
running against **synthetic fixture data**, not Berkshire's real content
and not real UK geography if avoidable. Nothing in this sprint touches
Cloudflare, Nominatim, or Berkshire's ingested LNRS content.

**Why the shapefile-free scope is deliberate, not a workaround:** the LNRS
Local Habitat Map shapefile this project's parent product depends on is
still unconfirmed. This sprint is scoped from the start to need nothing
from that blocker. It proves the engine works before any blocked or
undecided content questions matter.

**Start here — this is the only required reading.** `CONTEXT.md`
(provided alongside this file, and the very first thing Task 1 commits
into the repo) is written to be fully self-contained: what this project
is, why it exists, how it relates to WildStack's other product, the
content model, and the locked architecture decisions. If you have not
read it, read it before Task 1. It requires no external access of any
kind — no Confluence, no other files, no prior conversation context.

**Optional enrichment, not required — do not block on any of these:**
if this session happens to have access to WildStack's internal Confluence
or other planning documents, the following may add detail, but every task
below is written to be completable from CONTEXT.md and this file alone.

| Page/file | Why, if available |
|---|---|
| Decisions Log, Decisions 041–046 (Confluence, page 131193) | Full history behind the architecture decisions summarised in CONTEXT.md |
| OpenLNRS — Feature Roadmap (Confluence, page 51707916) | Phase tracking beyond this single sprint |
| LNRS Engine — Audience Narratives (Confluence, page 51445773) | Real audience messaging detail — not needed to build the *shape* of the fixture data, only if adapting it later for real content |
| [digidem/maplibre-storymap](https://github.com/digidem/maplibre-storymap) | A real, public, no-login-required precedent — MapLibre + Scrollama, config-driven "chapters." Study the config/chapter pattern. Do not copy wholesale — it's single-path; this project needs multi-path (audience-gated) routing on top, which that template doesn't have. |

**Explicitly out of scope for this sprint — do not build:**
- Any Berkshire-specific content, real geography, or real place names
- Cloudflare Pages deployment or Pages Functions
- Nominatim/geocoding integration of any kind
- The LNRS Local Habitat Map (ACB/APIB) layer — blocked, no shapefile
- Score-driven audience reordering (depends on an undecided question — see
  Follow-Up Sprints). Use a simple hardcoded per-audience chapter order
  instead.
- `nature_corridors` or any Track A PostGIS export

---

## Task 1 — Repo scaffold

**First action: commit `CONTEXT.md` (provided alongside this file) into
the repo root, unmodified.** This is the orientation document for the
next person or session that opens this repo — it must exist before
anything else, not as an afterthought in Task 8.

Then: standard open-source repo hygiene — `LICENSE` (Apache 2.0, full
text), `NOTICE` file per Apache 2.0 convention, `.gitignore` appropriate
to the chosen build tooling, `package.json`, top-level folder structure
separating engine code from fixture/demo content (fixture data must be
obviously and structurally separate from engine code — this boundary
matters later when real Berkshire content exists in a hosted instance
that is *not* this repo).

## Task 2 — README

Explain plainly: what this project is (a reusable scrollytelling engine
for presenting a Local Nature Recovery Strategy), that the shipped
fixture/demo content is synthetic and not any real council's actual LNRS,
and — briefly — that WildStack runs its own hosted instance with real
Berkshire content that is not part of this repo. Do not write marketing
copy here; this is a technical README for a developer evaluating whether
to adopt the tool.

## Task 3 — Config schema

Design a generic (not Berkshire-specific) config schema with three
concepts — full detail on all three is already in CONTEXT.md's "content
model" section, summarised here for the task list:

- **Chapter** — title, narrative text, a map state (center/zoom/active
  style layer(s)), and an arbitrary tag/code field generic enough that a
  real deployment could put PM codes there without the schema needing
  Berkshire-specific field names.
- **Path** — an ordered list of chapter references plus audience-facing
  framing text (the hook/bridge/action shape from the Audience Narratives
  page, generalised into schema fields — don't hardcode Berkshire's actual
  copy, design the *fields* those four paths would need).
- **Region** — name, boundary (bbox is sufficient for fixture purposes),
  source/attribution fields. Document this schema in a way that could
  later be cross-checked against Track A's `lnrs_region` design (Decision
  045) for conceptual consistency — no code or database sharing, just
  compatible shape.

## Task 4 — Fixture/demo dataset

Build a small synthetic dataset: an invented region (not Berkshire, not
any real UK place), 4–6 invented chapters, and all five paths (Path 0
baseline/explainer plus four audience paths) each referencing a subset of
those chapters in a different order with different framing text. This is
what ships in the public repo — keep it obviously fictional (e.g. a
made-up name) so there's no ambiguity about whether it's real LNRS content
from any council.

## Task 5 — Engine core

MapLibre GL JS map instance + Scrollama scroll-trigger wiring: as the
reader scrolls through a chapter's narrative text, the map transitions to
that chapter's stored state (center/zoom/layer visibility). Follow the
general shape of `digidem/maplibre-storymap`'s renderer, adapted to read
from this project's own config schema (Task 3) rather than its single-path
chapter list. Confirm current MapLibre GL JS and Scrollama versions/APIs
directly — do not assume version numbers from training data, both
libraries move independently of this project.

## Task 6 — Audience-gate entry screen

A simple entry screen: "I am a: resident / developer / council officer /
landowner" (plus a way to skip straight to Path 0). Selecting one loads
that path's chapter order and framing text from the config. This is
intentionally simple for Sprint 1 — a static per-path config lookup, not
a scored or algorithmically-weighted reordering (whether that's ever
worth building is an open, undecided question — see Follow-Up Sprints,
not something to design for now).

## Task 7 — Local dev and static build

npm scripts for local development and a static production build. The
build output should be something that could later be dropped onto
Cloudflare Pages without restructuring — but do not configure Cloudflare
itself in this sprint (Phase 2 of the roadmap, not Phase 0).

## Task 8 — Documentation update

**If this session has working Confluence access:** update the OpenLNRS
Feature Roadmap (page 51707916) — mark the Phase 0 items this sprint
actually completed as ✅ Done (not everything listed — only what was
genuinely built), note any deviations from this sprint prompt, and leave
anything not completed as ⏳ Not started rather than marking the whole
phase done if it wasn't.

**If this session does not have Confluence access** (the more likely
case for a fresh session): write a plain-text `SPRINT_01_SUMMARY.md` in
the repo instead, listing what was actually built vs. what this prompt
described, so David can transcribe it to the roadmap himself. Do not
skip this step just because Confluence isn't reachable — leave the
record somewhere.

## Task 9 — Commit

Commit message in present-tense imperative style, one line per major
piece (scaffold, schema, fixture data, engine, audience gate), following
the existing WildStack commit convention.

---

## Follow-Up Sprints — deferred, not forgotten

These are queued, not decided-against. Each has a named reason it isn't
in Sprint 1.

**Follow-up A — Berkshire content integration (Phase 1 of the roadmap).**
Blocked in part, not entirely:
- Not blocked: Path 0 baseline chapters (source: LNRS Process & Berkshire
  Overview, Confluence 51150974), National Character Area boundary layer
  (open dataset, no licence blocker), a `nature_corridors` public-safe
  export mechanism (new build work, not blocked, just not started).
- Blocked: the LNRS Local Habitat Map (ACB/APIB) — needs the shapefile
  question resolved first. Same blocker as Track A Phase 2.
- Needs a decision, not just build time: whether Paths 1–4 use real
  audience-narrative copy and whether audience reordering ever becomes
  score-driven — both depend on the open decisions logged on the Feature
  Roadmap page.

**Follow-up B — Geocoding and hosting (Phase 2 of the roadmap).**
Cloudflare Pages Functions geocoding proxy, actual deploy to
`berkshire.wildstack.org`, Cloudflare Web Analytics. Deliberately not in
Sprint 1 — there's nothing to deploy yet that isn't a fixture demo, and
deploying a fixture demo to the real Berkshire subdomain would be
confusing to anyone who found it.

**Follow-up C — Public launch (Phase 3 of the roadmap).** Not scheduled,
no trigger date — do not treat this as a future sprint to plan a date for.

**When to trigger Follow-up A:** once the shapefile access/licence
question resolves (tracked as a blocker on both this roadmap and Track A's
sprint plan) and/or once David resolves the priority-score-publication and
species/landowner-content-surfacing questions logged in the Feature
Roadmap's Open Decisions table.
