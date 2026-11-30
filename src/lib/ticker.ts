// Tek bir requestAnimationFrame döngüsü: Lenis + tüm sahneler buradan beslenir.
type Fn = (time: number) => void;
const subs = new Set<Fn>();
let running = false;

function loop(t: number) {
  subs.forEach((fn) => fn(t));
  if (subs.size) requestAnimationFrame(loop);
  else running = false;
}

export function subscribe(fn: Fn) {
  subs.add(fn);
  if (!running) {
    running = true;
    requestAnimationFrame(loop);
  }
  return () => {
    subs.delete(fn);
  };
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (x: number) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

/** Yapışkan (sticky) bir bölümde 0→1 ilerleme */
export function sectionProgress(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return clamp(-r.top / Math.max(1, el.offsetHeight - window.innerHeight));
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
