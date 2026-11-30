"use client";
import { RefObject, useEffect, useState } from "react";

/** Eleman görünür olduğunda true döner (bir kez veya sürekli) */
export function useInView<T extends Element>(ref: RefObject<T | null>, opts: IntersectionObserverInit & { once?: boolean } = {}) {
  const [inView, setInView] = useState(false);
  const { once = true, root, rootMargin = "0px", threshold = 0 } = opts;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setInView(true);
        if (once) io.disconnect();
      } else if (!once) setInView(false);
    }, { root, rootMargin, threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once, root, rootMargin, threshold]);
  return inView;
}
