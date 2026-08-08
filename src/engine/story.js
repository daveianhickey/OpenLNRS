import { resolvePath } from "./config.js";
import { bindScroll } from "./scroll.js";

/**
 * Renders one path — hook, bridge, ordered chapters, action — into the
 * story column and wires scroll triggers to the map. Returns a teardown
 * function so the caller can switch paths cleanly.
 */
export function renderStory(config, pathId, container, storyMap, { onSwitch }) {
  const { path, chapters } = resolvePath(config, pathId);

  container.innerHTML = "";

  const header = el("header", "story-header");
  header.append(
    el("p", "story-region", config.region.name),
    el("h1", "story-title", path.title),
    el("p", "story-hook", path.framing.hook),
    el("p", "story-bridge", path.framing.bridge),
    el("p", "story-scroll-cue", "Scroll ↓")
  );
  container.append(header);

  for (const chapter of chapters) {
    const section = el("section", "chapter");
    section.dataset.chapterId = chapter.id;
    section.append(el("h2", "chapter-title", chapter.title));
    if (chapter.tags?.length) {
      const tags = el("p", "chapter-tags");
      for (const tag of chapter.tags) tags.append(el("span", "chapter-tag", tag));
      section.append(tags);
    }
    for (const paragraph of chapter.body) {
      section.append(el("p", "chapter-body", paragraph));
    }
    container.append(section);
  }

  const footer = el("footer", "story-footer");
  footer.append(el("p", "story-action", path.framing.action));
  const switchButton = el("button", "story-switch", "Read this as someone else");
  switchButton.type = "button";
  switchButton.addEventListener("click", onSwitch);
  footer.append(switchButton);
  if (config.region.disclaimer) {
    footer.append(el("p", "story-disclaimer", config.region.disclaimer));
  }
  container.append(footer);

  const byId = new Map(chapters.map((c) => [c.id, c]));
  let activeElement = null;
  const scroller = bindScroll({
    step: container.querySelectorAll(".chapter"),
    onEnter: (element) => {
      activeElement?.classList.remove("is-active");
      element.classList.add("is-active");
      activeElement = element;
      storyMap.applyChapter(byId.get(element.dataset.chapterId));
    },
  });

  // Open on the first chapter's map state so the map matches the story
  // before the reader starts scrolling.
  storyMap.applyChapter(chapters[0]);
  window.scrollTo(0, 0);

  return function teardown() {
    window.removeEventListener("resize", scroller.resize);
    scroller.destroy();
    container.innerHTML = "";
  };
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
