import scrollama from "scrollama";

/**
 * Scrollama wiring: fires onEnter with the chapter element that scrolled
 * past the trigger line. Returns the scroller so callers can destroy it
 * when the story is torn down (e.g. switching audience).
 */
export function bindScroll({ step, onEnter }) {
  const scroller = scrollama();
  scroller
    .setup({ step, offset: 0.5 })
    .onStepEnter(({ element }) => onEnter(element));
  window.addEventListener("resize", scroller.resize);
  return scroller;
}
