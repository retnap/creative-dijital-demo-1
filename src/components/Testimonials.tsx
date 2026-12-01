"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { reviews, testimonials } from "@/content/site";
import { useCoverEntry } from "@/lib/cover";
import { clamp, prefersReducedMotion } from "@/lib/ticker";
import s from "./Testimonials.module.css";

/*
 * Müşteri yorumları (K-18, sarmal K-19). Ürünlerimiz'in üstüne biner (lib/cover.ts). Koyu, ekranı
 * kaplayan kart yapışık kalır; içinde three.js sahnesi (reviewScene.ts): yorum kartları ve desenli
 * karolar sarmal bir merdivende. Aşağı kaydırdıkça sarmal döner ve yorumlar sırayla öne gelir.
 *
 * Tek doğruluk kaynağı sayfa kaydırmasıdır. Yatay geçiş (trackpad, parmak, ← →, gösterge) sayfayı
 * o yorumun kaydırma yerine götürür (Lenis scrollTo); sahne her iki durumda da kaydırmayı okur, bu
 * yüzden iki giriş hiç çakışmaz. Dikey kaydırma ve Lenis hiçbir zaman engellenmez (preventDefault yok).
 *
 * Sahne bölüm görünüme yaklaşınca (1,5 ekran önce) dinamik import edilir. Yorumların metni her zaman
 * HTML listesinde: sahne modunda ekran okuyucuya açık ama görünmez, öne gelen yorum aria-live ile
 * duyurulur; ızgara modunda (hareketi azalt ya da WebGL yok) görünür kartlar olarak düz ızgarada.
 */

const N = testimonials.length;
/** Sarmalın başında ve sonunda bekleme payı (yapışık alanın oranı) */
const HOLD = 0.06;
const toIndex = (p: number) => clamp((p - HOLD) / (1 - 2 * HOLD)) * (N - 1);
const toProgress = (i: number) => HOLD + (i / (N - 1)) * (1 - 2 * HOLD);
/** Yatay trackpad hareketinin geçiş sayılması için birikmesi gereken yol (px) ve hareket sonu sessizliği (ms) */
const WHEEL_STEP = 24;
const WHEEL_QUIET = 200;
const SWIPE_MIN = 40;

const fill = (tpl: string, v: Record<string, string | number>) =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""));

type LenisLike = { scrollTo: (y: number, o?: { duration?: number; onComplete?: () => void }) => void };

export default function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [grid, setGrid] = useState(false);
  const [active, setActive] = useState(0);
  const [live, setLive] = useState("");
  const pending = useRef<number | null>(null);
  const pendingTimer = useRef(0);

  useCoverEntry(sectionRef, cardRef);

  /** Sayfayı i. yorumun kaydırma yerine götürür */
  const go = useCallback((i: number) => {
    const section = sectionRef.current;
    if (!section) return;
    i = clamp(Math.round(i), 0, N - 1);
    const range = section.offsetHeight - window.innerHeight;
    const y = section.getBoundingClientRect().top + window.scrollY + toProgress(i) * range;
    pending.current = i;
    window.clearTimeout(pendingTimer.current);
    const done = () => { pending.current = null; };
    pendingTimer.current = window.setTimeout(done, 1100);
    const lenis = (window as unknown as { __lenis?: LenisLike }).__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 0.9, onComplete: done });
    else window.scrollTo({ top: y, behavior: "smooth" });
  }, []);

  /** Bir yorum ileri ya da geri; hedef, yoldaki geçişin hedefinden ya da şu anki yorumdan sayılır */
  const step = useCallback((dir: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const r = section.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, section.offsetHeight - window.innerHeight));
    go((pending.current ?? Math.round(toIndex(p))) + dir);
  }, [go]);

  // Sahne
  useEffect(() => {
    const section = sectionRef.current;
    const card = cardRef.current;
    const canvas = canvasRef.current;
    if (!section || !card || !canvas) return;
    if (prefersReducedMotion()) {
      // Tarayıcı tercihi yalnızca istemcide bilinir
      setGrid(true);
      return;
    }

    let alive = true;
    let destroy: (() => void) | undefined;

    const start = async () => {
      try {
        await Promise.all([
          document.fonts.load('600 44px "Manrope Variable"'),
          document.fonts.load('700 condensed 44px "Archivo Variable"'),
        ]);
      } catch { /* font gelmezse yedek fontla çizilir */ }
      if (!alive) return;
      const { initReviewScene } = await import("./reviewScene");
      if (!alive) return;
      try {
        destroy = initReviewScene(canvas, section, testimonials, {
          fog: getComputedStyle(card).backgroundColor,
          toIndex,
          onIndex: setActive,
        });
      } catch {
        setGrid(true); // WebGL yok
      }
    };

    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      void start();
    }, { rootMargin: "150% 0px" });
    io.observe(section);

    return () => {
      alive = false;
      io.disconnect();
      destroy?.();
    };
  }, []);

  // Yatay geçiş: trackpad (wheel deltaX), parmak, ← →. Yalnızca kart yapışıkken.
  useEffect(() => {
    const section = sectionRef.current;
    const card = cardRef.current;
    if (!section || !card || grid) return;

    const engaged = () => {
      const r = section.getBoundingClientRect();
      return r.top <= 1 && r.bottom >= window.innerHeight - 1;
    };

    /*
     * Bir hareket = bir yorum. Geçişten sonra kilitlenir; eylemsizlik (azalan deltaX) birikmez.
     * Kilit açılır: WHEEL_QUIET ms sessizlikten sonra gelen olay azalan kuyruğun devamı değilse
     * (büyüklüğü öncekinden belirgin büyük ya da sessizlik uzun) ya da eylemsizlik sürerken yeni bir
     * hareket açıkça hızlanırsa.
     */
    let acc = 0, locked = false, lastT = 0, lastMag = 0, stepT = 0;
    const onWheel = (e: WheelEvent) => {
      const k = e.deltaMode === 1 ? 16 : 1;
      const dx = e.deltaX * k, dy = e.deltaY * k;
      const now = e.timeStamp, gap = now - lastT, mag = Math.abs(dx);
      if (Math.abs(dx) <= Math.abs(dy)) { if (!locked) acc = 0; return; }
      if (locked) {
        const fresh = gap > WHEEL_QUIET && (mag > lastMag * 1.5 || gap > WHEEL_QUIET * 3);
        const surge = now - stepT > 300 && mag > 12 && mag > lastMag * 2.5;
        if (fresh || surge) { locked = false; acc = 0; }
      }
      lastT = now; lastMag = mag;
      if (locked || !engaged()) return;
      acc += dx;
      if (Math.abs(acc) >= WHEEL_STEP) {
        locked = true;
        stepT = now;
        step(Math.sign(acc));
        acc = 0;
      }
    };

    let sx = 0, sy = 0, tracking = false;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) { tracking = false; return; }
      tracking = true;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!tracking) return;
      tracking = false;
      const t = e.changedTouches[0];
      const dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) <= Math.abs(dy) * 1.2 || !engaged()) return;
      // Lenis kendi touchend işleyicisinde kaydırma animasyonunu sıfırlar: geçişi ondan sonraya bırak
      window.setTimeout(() => step(dx < 0 ? 1 : -1), 0);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.altKey || e.ctrlKey || e.metaKey || !engaged()) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, select, [contenteditable]")) return;
      step(e.key === "ArrowRight" ? 1 : -1);
    };

    section.addEventListener("wheel", onWheel, { passive: true });
    card.addEventListener("touchstart", onTouchStart, { passive: true });
    card.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      section.removeEventListener("wheel", onWheel);
      card.removeEventListener("touchstart", onTouchStart);
      card.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, [grid, step]);

  // Öne gelen yorumu duyur: kaydırırken her yorumu okumasın diye yorum yerine oturunca
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const t = testimonials[active];
    const id = window.setTimeout(() => {
      setLive(fill(reviews.live, { n: active + 1, total: N, name: t.name, role: t.role, quote: t.quote }));
    }, 500);
    return () => window.clearTimeout(id);
  }, [active]);

  useEffect(() => () => window.clearTimeout(pendingTimer.current), []);

  return (
    <section
      ref={sectionRef}
      id={reviews.id}
      className={s.section}
      data-mode={grid ? "grid" : "scene"}
      aria-labelledby="yorumlar-title"
    >
      <div ref={cardRef} className={s.card}>
        <canvas ref={canvasRef} className={s.canvas} aria-hidden="true" />
        <div className={s.head}>
          <h2 id="yorumlar-title" className={s.title}>{reviews.title}</h2>
        </div>
        <ul className={s.list} aria-label={reviews.listLabel}>
          {testimonials.map((t) => (
            <li key={t.name} className={s.item}>
              <figure>
                <blockquote className={s.quote}>
                  <p>“{t.quote}”</p>
                </blockquote>
                <figcaption className={s.who}>
                  <strong className={s.name}>{t.name}</strong>
                  <span className={s.role}>{t.role}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        {!grid && (
          <div className={s.nav} role="group" aria-label={reviews.navLabel}>
            {testimonials.map((t, i) => (
              <button
                key={t.name}
                type="button"
                className={s.dot}
                aria-label={fill(reviews.itemLabel, { n: i + 1, name: t.name })}
                aria-current={i === active ? "true" : undefined}
                onClick={() => go(i)}
              />
            ))}
          </div>
        )}
        <p className={s.live} aria-live="polite">{grid ? "" : live}</p>
      </div>
    </section>
  );
}
