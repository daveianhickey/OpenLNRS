// MapLibre GL JS v6 has named exports only — no default export.
import { Map as MapLibreMap, setWorkerUrl } from "maplibre-gl";
// MapLibre v6 loads its worker from a separate file resolved at runtime,
// which bundlers can't see; hand it a Vite-bundled worker URL explicitly or
// the worker 404s and every source silently fails to load.
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { toggleableLayerIds } from "./config.js";

setWorkerUrl(maplibreWorkerUrl);

/**
 * The MapLibre side of the engine: one map instance whose camera and layer
 * visibility are driven entirely by chapter map states.
 */
export function createStoryMap(config, container) {
  const map = new MapLibreMap({
    container,
    style: config.map.style,
    // The story column drives the camera; direct interaction is off so
    // scrolling the page never fights the map.
    interactive: false,
    attributionControl: { compact: true },
  });

  const toggleable = toggleableLayerIds(config);
  let styleReady = false;
  let pendingChapter = null;

  map.on("load", () => {
    for (const [id, source] of Object.entries(config.map.sources ?? {})) {
      map.addSource(id, absolutizeData(source));
    }
    for (const layer of config.map.layers ?? []) {
      map.addLayer(layer);
    }
    styleReady = true;
    if (pendingChapter) {
      applyChapter(pendingChapter);
      pendingChapter = null;
    }
  });

  function applyChapter(chapter) {
    if (!styleReady) {
      // A chapter can become active before the style finishes loading
      // (e.g. deep link straight into a path); apply it once ready.
      pendingChapter = chapter;
      return;
    }
    const { center, zoom, bearing = 0, pitch = 0, layers = [] } = chapter.map;
    map.flyTo({ center, zoom, bearing, pitch, essential: true });
    const visible = new Set(layers);
    for (const id of toggleable) {
      map.setLayoutProperty(id, "visibility", visible.has(id) ? "visible" : "none");
    }
  }

  return { map, applyChapter };
}

/**
 * Configs use page-relative data URLs (e.g. "/data/rivers.geojson") so they
 * stay host-agnostic, but MapLibre fetches GeoJSON inside a worker where
 * relative URLs can't resolve — make them absolute against the page here.
 */
function absolutizeData(source) {
  if (source.type === "geojson" && typeof source.data === "string") {
    return { ...source, data: new URL(source.data, document.baseURI).href };
  }
  return source;
}
