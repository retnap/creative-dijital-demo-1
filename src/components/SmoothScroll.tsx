"use client";
import Lenis from "lenis";
import { useEffect } from "react";
import { prefersReducedMotion, subscribe } from "@/lib/ticker";

/** Lenis ile yumuşak kaydırma. "Hareketi azalt" açıksa devre dışı. */
export default function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: 0 } });
    const unsub = subscribe((t) => lenis.raf(t));
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    return () => {
      unsub();
      lenis.destroy();
    };
  }, []);
  return null;
}
