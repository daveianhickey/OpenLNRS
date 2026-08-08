import "maplibre-gl/dist/maplibre-gl.css";
import "./styles/main.css";
import { loadConfig } from "./engine/config.js";
import { createStoryMap } from "./engine/map.js";
import { renderGate, hideGate } from "./engine/gate.js";
import { renderStory } from "./engine/story.js";

const params = new URLSearchParams(window.location.search);
const configUrl = params.get("config") ?? "/config.json";

async function init() {
  const config = await loadConfig(configUrl);
  document.title = `${config.region.name} — OpenLNRS`;

  const gateEl = document.getElementById("gate");
  const storyEl = document.getElementById("story");
  const storyMap = createStoryMap(config, document.getElementById("map"));

  let teardown = null;

  function openGate() {
    teardown?.();
    teardown = null;
    renderGate(config, gateEl, openPath);
  }

  function openPath(pathId) {
    hideGate(gateEl);
    teardown?.();
    teardown = renderStory(config, pathId, storyEl, storyMap, { onSwitch: openGate });
    const url = new URL(window.location);
    url.searchParams.set("path", pathId);
    window.history.replaceState(null, "", url);
  }

  // Debug handle for the console and for automated smoke tests.
  window.__openlnrs = { config, map: storyMap.map };

  const requested = params.get("path");
  if (requested && config.paths.some((p) => p.id === requested)) {
    openPath(requested);
  } else {
    openGate();
  }
}

init().catch((err) => {
  console.error(err);
  document.getElementById("story").innerHTML =
    `<div class="load-error"><h1>Couldn't load this story</h1><p></p></div>`;
  document.querySelector(".load-error p").textContent = err.message;
});
