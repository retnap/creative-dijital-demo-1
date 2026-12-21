"use client";
import { Fragment, useEffect, type RefObject } from "react";
import { prefersReducedMotion } from "./ticker";

/*
 * Satır satır açılan metin (Hakkımızda sayfası, K-24).
 * <Words> metni kelimelere böler: her kelime kendi taşma maskesinde (.w, overflow: clip) bir iç span.
 * useLineReveal kelimelerin ekrandaki satırını ölçer (üst kenarı aynı olanlar aynı satır), her kelimeye
 * satır sırasını (--i) yazar; aynı satırın kelimeleri aynı gecikmeyle birlikte alttan yükselir, yani
 * her satır kendi maskesinden çıkar. Son satırın kelimeleri data-last alır (ör. turuncu son satır).
 * Ekran boyu değişince yeniden ölçülür. Durum kapsayıcıdaki data-reveal'de: "wait" (gizli), "in" (açık).
 * SSR'da "wait" gelir; JS yoksa <noscript> stili açar (AboutPage). Hareketi azalt: doğrudan "in".
 * Yalnızca transform ve color değişir; geçişler CSS'te.
 */

export function Words({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="w"><span>{w}</span></span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

/** Satırları ölçer; satır sayısını döndürür */
export function measureLines(el: HTMLElement) {
  const words = el.querySelectorAll<HTMLElement>(".w");
  let line = -1;
  let top = -Infinity;
  const rows: number[] = [];
  words.forEach((w) => {
    const t = w.offsetTop;
    if (t > top + 2) { line++; top = t; }
    rows.push(line);
  });
  words.forEach((w, k) => {
    w.style.setProperty("--i", String(rows[k]));
    if (rows[k] === line) w.dataset.last = "";
    else delete w.dataset.last;
  });
  return line + 1;
}

/**
 * trigger "load": ölçünce hemen açılır. "view": öğe ekranın alt %12'sini geçince açılır.
 * Birden çok öğe verilirse her biri kendi zamanında açılır. Öğe sayısı değişkense (paket sayfasındaki
 * gruplar, K-30) ref dizisi yerine öğeleri döndüren bir işlev verilebilir.
 */
export function useLineReveal(
  refs: RefObject<HTMLElement | null>[] | (() => HTMLElement[]),
  trigger: "load" | "view",
) {
  useEffect(() => {
    const els = typeof refs === "function"
      ? refs()
      : refs.map((r) => r.current).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const still = prefersReducedMotion();

    const remeasure = () => els.forEach(measureLines);
    remeasure();
    let lastW = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === lastW) return; // mobil adres çubuğu yükseklik değiştirir, satırlar aynı
      lastW = window.innerWidth;
      remeasure();
    };
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(remeasure);

    const show = (el: HTMLElement) => { el.dataset.reveal = "in"; };

    if (still) {
      els.forEach(show);
      return () => window.removeEventListener("resize", onResize);
    }

    if (trigger === "load") {
      // Font gelmeden ölçülen satırlar kayabilir: font hazır olunca (en geç 600 ms) başlar
      let done = false;
      const go = () => {
        if (done) return;
        done = true;
        remeasure();
        requestAnimationFrame(() => els.forEach(show));
      };
      document.fonts?.ready.then(go);
      const t = window.setTimeout(go, 600);
      return () => { window.clearTimeout(t); window.removeEventListener("resize", onResize); };
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        show(e.target as HTMLElement);
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    els.forEach((el) => io.observe(el));
    return () => { io.disconnect(); window.removeEventListener("resize", onResize); };
    // refs dizisi her çizimde yeni; öğeler sabit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
