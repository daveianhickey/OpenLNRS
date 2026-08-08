# OpenLNRS — Developer & Agent Orientation

This file is the primary orientation document for any developer or AI
coding agent working on this repository. Read it before writing any code.
It is written to be sufficient on its own — you do not need access to
WildStack's internal Confluence, prior conversation history, or any other
document to understand what this project is and what to build.

---

## What this project is

OpenLNRS is an open-source (Apache 2.0), config-driven **scrollytelling
engine** for presenting a Local Nature Recovery Strategy (LNRS) — a
statutory UK nature-recovery plan that every English county must publish
under the Environment Act 2021. The engine combines narrative,
scroll-triggered text with a synced interactive map: as a reader scrolls
through a short passage, the map pans, zooms, or changes layers to match
what they're reading. This pattern is sometimes called "scrollytelling"
or a "story map."

It is built on **MapLibre GL JS** (the map) and **Scrollama.js** (the
scroll-trigger library). Confirm current versions of both directly before
building against them — do not assume version numbers or current APIs
from training data, as both libraries move independently of this project.

## Why this exists

Several English councils have already published their LNRS as a guided
narrative-plus-map experience (via Esri's commercial ArcGIS StoryMaps
product). It works, but it's commercial, and every example found presents
the strategy from one angle only: "how to do it and make a plan" — useful
for a planner, not for a resident, developer, council officer, or
landowner trying to understand why any of this matters to them personally.

OpenLNRS exists to do two things at once: build something genuinely
better than the existing pattern (see "The audience-gate concept" below),
and do it as free, open, self-hostable software — no Esri account
required — so any LNRS body can adopt and reuse it.

## Who built this and why it's open source

OpenLNRS is built by **WildStack**, a commercial SaaS company whose main
product automates Biodiversity Net Gain (BNG) baseline assessments for UK
property developers. WildStack built OpenLNRS as a separate, deliberately
open-source project for two reasons: it's genuinely useful public
infrastructure, and building it in the open grows WildStack's brand and
credibility with the councils and ecologists who are also its commercial
audience.

**This repo does not contain WildStack's commercial product**, and never
will. That product (internally called "Track A") lives in a completely
separate, private repository, has its own database, and is not open
source. OpenLNRS ("Track B") shares no code, no database, and no licence
with it. The only things they share are a general concept of what "a
region" means (so the two could describe data compatibly if it were ever
useful) and some underlying research content — nothing more.

## Whose content this repo contains — important

**This repo ships with synthetic, invented fixture/demo content only.**
It does not and must not contain any real council's actual LNRS content,
including Berkshire's. WildStack separately runs its own hosted instance
of this engine, populated with real Berkshire LNRS content, at a
different (private, not-this-repo) location. If you are extending this
repo, use clearly fictional place names, an invented region, and made-up
narrative content — never real UK geography or real LNRS text.

## The content model — what this engine actually renders

Three concepts, all config-driven (not hardcoded per-deployment):

- **Chapter** — one scrollable narrative section. Has a title, narrative
  text, and a map state (center, zoom, which layers are visible). Chapters
  are the atomic unit of content.
- **Path** — an ordered sequence of chapter references, plus framing text
  that wraps them for a specific audience. A deployment needs five paths:
  one neutral baseline/explainer path ("what is an LNRS and how is it
  built") and four audience paths (resident, developer, council,
  landowner). **Critically: paths reorder and reframe the same set of
  chapters — they do not duplicate content into five separate chapter
  sets.** The audience gate (see below) is a routing decision, not five
  different sites glued together.
- **Region** — the geographic area a given deployment covers: name,
  boundary, and source/attribution information. This repo's fixture data
  should use an invented region, not a real place.

## The audience-gate concept — why paths exist

Different readers have different reasons to care about the same
underlying facts. A resident cares about clean water, flooding, and
wellbeing. A developer cares about planning cost and speed. A council
cares about statutory duty and political pressure. A landowner cares
about revenue. Rather than writing separate content for each, the engine
opens with a simple gate — "I am a: resident / developer / council
officer / landowner" (with a way to skip straight to the neutral
baseline) — and loads that audience's path: the same chapters, reordered,
with different framing text wrapped around them.

For Sprint 1 (see the accompanying sprint prompt), this reordering is a
simple static per-path config lookup — not a scored or algorithmic
reordering. Whether reordering should ever be driven by a more
sophisticated weighting is an open question for a future sprint, not
something to build now.

## Architecture — locked decisions, do not relitigate without explicit instruction

- **Static-first.** The site is a static build (config JSON + the
  MapLibre/Scrollama engine). No general-purpose backend.
- **One narrow, deliberate exception, not yet built:** address/postcode
  geocoding (a "see what's happening near you" feature) cannot be pure
  client-side, because the free Nominatim geocoding service's usage
  policy caps an *entire application's* combined traffic at 1
  request/second — a client-only implementation has no way to enforce
  that across different visitors' browsers. When this feature is built,
  it will use a small serverless function (Cloudflare Pages Functions) to
  hold that logic server-side — not a general backend service. This is
  not part of Sprint 1.
- **Licence:** Apache 2.0.
- **Deploy target (future, not Sprint 1):** WildStack's own hosted
  instance, with real Berkshire content, deploys separately to Cloudflare
  Pages. This repo's fixture demo is not deployed anywhere yet.

## What's explicitly out of scope right now

Do not build these unless a specific sprint prompt asks for them:

- Any real council's LNRS content, including Berkshire's
- Real UK geography in fixture/demo data
- Geocoding or any Cloudflare integration
- Score-weighted audience reordering (undecided, see above)
- A general backend of any kind

## If you have access to more context

This file is meant to be sufficient on its own. If the session you're
running in happens to also have access to WildStack's internal Confluence
or additional planning documents, they may add useful detail — but you
should never need them to make progress. If something in an accompanying
sprint prompt assumes access you don't have, treat this file as the
authoritative fallback and proceed from here.
