# OpenLNRS config schema

A deployment of OpenLNRS is one JSON config file (validated by
[`schema/config.schema.json`](../schema/config.schema.json)) plus whatever
GeoJSON files its map sources point at. The engine is content-agnostic: it
knows nothing about any particular region, council, or strategy — everything
it renders comes from this config.

The config has three content concepts — **Region**, **Chapter**, **Path** —
plus a **map** section that is mostly a pass-through to MapLibre GL JS.

```
config.json
├── version      "1"
├── region       who/where this deployment is about
├── map          basemap style + deployment-owned sources/layers
├── chapters[]   the shared pool of narrative sections
└── paths[]      audience-specific orderings + framing of those chapters
```

## Region

The geographic area the deployment covers.

| Field | Type | Notes |
|---|---|---|
| `id` | string | Stable identifier for the region. |
| `name` | string | Display name. |
| `description` | string? | Short prose description. |
| `disclaimer` | string? | Rendered in the UI when present. The shipped fixture uses this to say its region is fictional. |
| `boundary.bbox` | `[west, south, east, north]` | WGS84 lon/lat. A bbox is sufficient for the engine; a deployment that has a boundary polygon ships it as an ordinary map source/layer. |
| `sources[]` | `{name, attribution?, url?}` | Where the boundary and content came from. |

**Compatibility note (deliberate, minimal):** this shape — a named region
with a boundary and per-source attribution — is intentionally conceptually
compatible with how WildStack's separate commercial product describes an
LNRS region internally, so the two systems could describe the same
geography consistently if that were ever useful. That is the entire extent
of the relationship: no code, database, or schema files are shared, and
nothing in this repo depends on that product.

## Chapter

The atomic unit of content: one scrollable narrative section tied to one
map state. Chapters are audience-neutral — audience-specific voice lives in
paths, not here.

| Field | Type | Notes |
|---|---|---|
| `id` | string | Referenced by paths. |
| `title` | string | Section heading. |
| `body` | string[] | Narrative text, one entry per paragraph. Plain text. |
| `tags` | string[]? | Arbitrary codes/tags. Opaque to the engine; rendered as small labels. A real deployment can put its strategy's priority or measure codes here — the schema deliberately has no domain-specific field names. |
| `map.center` | `[lon, lat]` | Camera target. |
| `map.zoom` | number | Camera zoom. |
| `map.bearing`, `map.pitch` | number? | Optional camera rotation/tilt. |
| `map.layers` | string[]? | Layer ids visible while this chapter is active — see layer toggling below. |

**Layer toggling:** the union of every id appearing in any chapter's
`map.layers` is the set of *story-toggleable* layers. When a chapter
becomes active, the engine shows the toggleable layers that chapter lists
and hides the rest. Layers never referenced by any chapter (e.g. a
region-boundary outline) are left alone and keep the visibility declared
in their own layer spec.

## Path

An ordered sequence of chapter references plus framing text for one
audience. Paths **reorder and reframe the same chapter pool** — they do
not duplicate content. A typical deployment ships five: one `baseline`
explainer path and four `audience` paths (resident, developer, council
officer, landowner), but the engine renders whatever paths the config
declares.

| Field | Type | Notes |
|---|---|---|
| `id` | string | Used in the `?path=` URL parameter for deep links. |
| `kind` | `"baseline"` \| `"audience"` | The audience gate shows `audience` paths as its main choices and the `baseline` path as the skip option. |
| `label` | string | The gate button text, completing "I am …" (e.g. "a resident"). |
| `title` | string | Heading at the top of the path. |
| `framing.hook` | string | Why this matters *to you* — shown first, before any chapter. |
| `framing.bridge` | string | Connects the hook to the strategy content — shown between the hook and the chapters. |
| `framing.action` | string | What you can do next — shown after the last chapter. |
| `chapters` | string[] | Ordered chapter ids; each must exist in the top-level `chapters` list. |

The hook → bridge → action shape is a generalisation of the audience
narrative structure the engine is designed around: every audience gets an
opening that speaks to their own stakes, a link from those stakes to the
strategy, and a concrete next step. The *fields* are generic; the *copy*
belongs to each deployment.

Ordering is static, by design: whichever order a path's `chapters` array
declares is the order rendered. Score-driven or weighted reordering is an
open question for a future sprint and deliberately not part of this schema.

## map

| Field | Type | Notes |
|---|---|---|
| `style` | string \| object | MapLibre style URL or inline style object. The fixture ships a minimal inline style (a plain background) so the demo has no external dependencies; a real deployment would normally point at a proper basemap style URL here. |
| `sources` | object? | MapLibre source specs keyed by source id, added after style load. |
| `layers` | object[]? | MapLibre layer specs added after style load, in array order. Standard MapLibre layer JSON — the engine does not restrict paint/layout properties. |

## Validation

The engine performs light structural validation on load (required keys,
every path's chapter refs resolving) and fails with a descriptive error
rather than rendering a broken story. Full validation is the JSON Schema's
job — point your editor or CI at `schema/config.schema.json`.
