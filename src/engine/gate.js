/**
 * The audience gate: "I am a: …" entry screen. Audience paths become the
 * main choices; the baseline path becomes the skip link underneath. A
 * static per-path lookup by design — selection just picks which path's
 * chapter order and framing the story renders.
 */
export function renderGate(config, container, onSelect) {
  const audience = config.paths.filter((p) => p.kind === "audience");
  const baseline = config.paths.find((p) => p.kind === "baseline");

  container.innerHTML = "";
  container.className = "gate";

  const panel = el("div", "gate-panel");

  panel.append(
    el("p", "gate-region", config.region.name),
    el("h1", "gate-title", "Nature recovery, from where you stand"),
    el(
      "p",
      "gate-intro",
      "The same strategy reads differently depending on who you are. Tell us, and we'll start with what matters most to you."
    )
  );

  const prompt = el("p", "gate-prompt", "I am…");
  panel.append(prompt);

  const choices = el("div", "gate-choices");
  for (const path of audience) {
    const button = el("button", "gate-choice", path.label);
    button.type = "button";
    button.addEventListener("click", () => onSelect(path.id));
    choices.append(button);
  }
  panel.append(choices);

  if (baseline) {
    const skip = el("button", "gate-skip", `Skip — I'm ${baseline.label}`);
    skip.type = "button";
    skip.addEventListener("click", () => onSelect(baseline.id));
    panel.append(skip);
  }

  if (config.region.disclaimer) {
    panel.append(el("p", "gate-disclaimer", config.region.disclaimer));
  }

  container.append(panel);
  container.hidden = false;
}

export function hideGate(container) {
  // Drop the class too: .gate's display rule would otherwise override the
  // hidden attribute and leave an invisible full-screen overlay eating clicks.
  container.className = "";
  container.hidden = true;
  container.innerHTML = "";
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
