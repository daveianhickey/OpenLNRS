/**
 * Config loading and light structural validation.
 *
 * Full validation belongs to schema/config.schema.json; this module only
 * checks enough structure to fail loudly with a useful message instead of
 * rendering a broken story.
 */

export async function loadConfig(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load config from ${url}: HTTP ${res.status}`);
  }
  const config = await res.json();
  validate(config, url);
  return config;
}

function validate(config, url) {
  const fail = (msg) => {
    throw new Error(`Invalid config at ${url}: ${msg}`);
  };

  if (config.version !== "1") fail(`unsupported version ${JSON.stringify(config.version)}`);
  if (!config.region?.name) fail("region.name is required");
  if (!config.map?.style) fail("map.style is required");
  if (!Array.isArray(config.chapters) || config.chapters.length === 0) {
    fail("chapters must be a non-empty array");
  }
  if (!Array.isArray(config.paths) || config.paths.length === 0) {
    fail("paths must be a non-empty array");
  }

  const chapterIds = new Set();
  for (const chapter of config.chapters) {
    if (!chapter.id) fail("every chapter needs an id");
    if (chapterIds.has(chapter.id)) fail(`duplicate chapter id ${chapter.id}`);
    chapterIds.add(chapter.id);
    if (!chapter.title || !Array.isArray(chapter.body)) {
      fail(`chapter ${chapter.id} needs a title and a body array`);
    }
    if (!Array.isArray(chapter.map?.center) || typeof chapter.map?.zoom !== "number") {
      fail(`chapter ${chapter.id} needs map.center and map.zoom`);
    }
  }

  const pathIds = new Set();
  for (const path of config.paths) {
    if (!path.id) fail("every path needs an id");
    if (pathIds.has(path.id)) fail(`duplicate path id ${path.id}`);
    pathIds.add(path.id);
    if (!path.framing?.hook || !path.framing?.bridge || !path.framing?.action) {
      fail(`path ${path.id} needs framing.hook, framing.bridge and framing.action`);
    }
    if (!Array.isArray(path.chapters) || path.chapters.length === 0) {
      fail(`path ${path.id} needs a non-empty chapters array`);
    }
    for (const ref of path.chapters) {
      if (!chapterIds.has(ref)) {
        fail(`path ${path.id} references unknown chapter ${ref}`);
      }
    }
  }
}

/** Resolve a path's ordered chapter refs into chapter objects. */
export function resolvePath(config, pathId) {
  const path = config.paths.find((p) => p.id === pathId);
  if (!path) throw new Error(`Unknown path ${pathId}`);
  const byId = new Map(config.chapters.map((c) => [c.id, c]));
  return { path, chapters: path.chapters.map((id) => byId.get(id)) };
}

/**
 * The union of every layer id referenced by any chapter — the set of layers
 * the engine toggles per chapter. Layers outside this set are never touched.
 */
export function toggleableLayerIds(config) {
  const ids = new Set();
  for (const chapter of config.chapters) {
    for (const id of chapter.map.layers ?? []) ids.add(id);
  }
  return ids;
}
