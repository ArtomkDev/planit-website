type Draw = (now: number) => void;

// Decorative canvases draw in the same frames. Between them the page is idle instead of waking on every refresh.
const SMOOTH = 1000 / 30;
const CALM = 1000 / 20;
// Wake half a 60 Hz frame early, so the next refresh is the one that is due.
const EARLY = 8;
const subscribers = new Set<Draw>();
let timer = 0;
let frame = 0;
let last = 0;

function tick(now: number) {
  const interval = window.matchMedia("(pointer: coarse)").matches ? CALM : SMOOTH;
  // After a timer the browser may run the callback at once, stamped with a frame that has already passed.
  if (now - last < interval - EARLY) {
    frame = window.requestAnimationFrame(tick);
    return;
  }
  last = now;
  timer = window.setTimeout(() => { frame = window.requestAnimationFrame(tick); }, Math.max(0, now + interval - EARLY - performance.now()));
  for (const draw of subscribers) draw(now);
}

/** Calls draw about 30 times a second, or 20 on touch screens, until the returned function is called. */
export function onAmbientFrame(draw: Draw) {
  if (subscribers.size === 0) frame = window.requestAnimationFrame(tick);
  subscribers.add(draw);
  return () => {
    subscribers.delete(draw);
    if (subscribers.size > 0) return;
    window.clearTimeout(timer);
    window.cancelAnimationFrame(frame);
  };
}
