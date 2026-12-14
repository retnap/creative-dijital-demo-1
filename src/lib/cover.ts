import { useEffect, type RefObject } from "react";
import { clamp, prefersReducedMotion, smooth, subscribe } from "./ticker";

/*
 * Bölümden bölüme geçiş (K-14, K-15): önceki bölüm yapışık kalıp geri çekilir, sonraki bölümün
 * kartı alttan yükselip üstüne biner. İki taraf da buradan çalışır:
 *  - Alttaki bölüm: son 100svh'ı örtülme payıdır (CSS: fazladan 100svh + margin-bottom: -100svh).
 *    coverProgress() bu payın ilerlemesini verir, recede() sahneyi küçültüp karartır.
 *    Kendi kaydırma döngüsü olan bölüm (kamera) ikisini kendi döngüsünde çağırır; olmayan
 *    bölüm useRecede() kullanır (yapışma yeri de orada ölçülür).
 *  - Üstteki bölüm: useCoverEntry() kartını yanlardan içeride ve daha yuvarlak köşeyle sokar,
 *    yükseldikçe clip-path ile normal çerçeveye açar (genişlik animasyonu yok).
 * Yalnızca transform, opacity ve clip-path yazılır; değer değişmedikçe DOM'a dokunulmaz.
 */

/** Geri çekilme: sahne en fazla bu kadar küçülür ve kararır */
const RECEDE_SCALE = 0.04;
const RECEDE_DIM = 0.6;

/** Kartın girişteki daralması: yan boşluk (ekran genişliğinin oranı, px sınırlı) ve köşe çarpanı */
const ENTRY_INSET = 0.085;
const ENTRY_INSET_MIN = 18;
const ENTRY_INSET_MAX = 132;
const ENTRY_RADIUS = 2.4;

/**
 * Örtülme ilerlemesi (0–1): bölümün son 100svh'ı. 0: sonraki bölümün üst kenarı ekranın
 * altında, 1: sonraki bölüm ekranı kapladı.
 */
export function coverProgress(section: HTMLElement, vh = window.innerHeight) {
  const top = section.getBoundingClientRect().top;
  return clamp((-top - (section.offsetHeight - 2 * vh)) / vh);
}

/**
 * Örtülürken sahne %96'ya küçülür ve %40'a kadar kararır. 0'da satır içi stil temizlenir.
 * Tamamen örtülünce gizlenir: arkasında kalan sahne (ör. kamera) bir sonraki geçişte
 * küçülen kartın çevresinden görünmesin.
 */
export function recede(el: HTMLElement, cover: number) {
  el.style.transform = cover ? `scale(${(1 - cover * RECEDE_SCALE).toFixed(4)})` : "";
  el.style.opacity = cover ? (1 - cover * RECEDE_DIM).toFixed(3) : "";
  el.style.visibility = cover >= 1 ? "hidden" : "";
}

/**
 * Kendi döngüsü olmayan bölüm için: yapışık sahne örtülürken geri çekilir. Sahne ekrandan
 * uzunsa (dar ekran) alt kenarı ekranın altına gelince yapışır: top = min(çerçeve, vh − h − çerçeve).
 */
export function useRecede(sectionRef: RefObject<HTMLElement | null>, stickyRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    if (!section || !sticky) return;

    const place = () => {
      // Yapışık olmayan hal (ör. yorumların ızgara modu): top kartı kaydırmasın
      if (getComputedStyle(sticky).position !== "sticky") { sticky.style.top = ""; return; }
      const pad = parseFloat(getComputedStyle(section).paddingTop) || 0;
      const top = Math.min(pad, window.innerHeight - sticky.offsetHeight - pad);
      sticky.style.top = `${top}px`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(sticky);
    window.addEventListener("resize", place);

    if (prefersReducedMotion()) {
      return () => { ro.disconnect(); window.removeEventListener("resize", place); };
    }

    let last = -1;
    const unsub = subscribe(() => {
      const vh = window.innerHeight;
      const top = section.getBoundingClientRect().top;
      if (top > vh) { // henüz gelmedi
        if (last !== 0) { last = 0; recede(sticky, 0); }
        return;
      }
      const cover = Math.round(coverProgress(section, vh) * 1000) / 1000;
      if (cover === last) return;
      last = cover;
      recede(sticky, cover);
    });
    return () => {
      unsub();
      ro.disconnect();
      window.removeEventListener("resize", place);
      recede(sticky, 0);
      sticky.style.top = "";
    };
  }, [sectionRef, stickyRef]);
}

/**
 * Gelen bölümün kartı: yükseldikçe yanlardan açılır, köşeleri normale döner.
 * Hareketi azalt: kart olduğu gibi gelir.
 */
export function useCoverEntry(sectionRef: RefObject<HTMLElement | null>, cardRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = sectionRef.current;
    const card = cardRef.current;
    if (!section || !card || prefersReducedMotion()) return;
    let inset = 0;
    let radius = 0;
    const measure = () => {
      inset = clamp(window.innerWidth * ENTRY_INSET, ENTRY_INSET_MIN, ENTRY_INSET_MAX);
      radius = parseFloat(getComputedStyle(card).borderTopLeftRadius) || 0;
    };
    measure();
    window.addEventListener("resize", measure);
    let last = "";
    const unsub = subscribe(() => {
      const vh = window.innerHeight;
      const top = section.getBoundingClientRect().top;
      if (top > vh * 1.5 && last) return; // henüz uzakta
      const e = smooth((vh - top) / vh); // 0: alt kenarda, 1: ekranı kapladı
      const value = e >= 1
        ? ""
        : `inset(0 ${(inset * (1 - e)).toFixed(1)}px round ${(radius * (ENTRY_RADIUS - (ENTRY_RADIUS - 1) * e)).toFixed(1)}px)`;
      const key = value || "none";
      if (key === last) return;
      last = key;
      card.style.clipPath = value;
    });
    return () => {
      unsub();
      window.removeEventListener("resize", measure);
      card.style.clipPath = "";
    };
  }, [sectionRef, cardRef]);
}
