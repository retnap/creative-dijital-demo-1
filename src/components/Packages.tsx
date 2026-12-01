"use client";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { products, whatsappLink } from "@/content/site";
import { useCoverEntry } from "@/lib/cover";
import s from "./Packages.module.css";

/*
 * Ürünlerimiz (K-16). Hakkımızda'nın üstüne biner (lib/cover.ts; Hakkımızda yapışık kalıp geri
 * çekilir). Kartın içinde manzaranın gökyüzü kısmı. Masaüstünde başlık ve paket adları solda,
 * kart yelpazesi sağda; dar ekranda alt alta.
 * Üç paket kartı aynı anda DOM'da; konumu (etkin olana uzaklığı) data-slot ile CSS'ten gelir.
 * Kart değişince komşular transform geçişiyle kayar; karşı kenara geçen kart ortadakinin
 * arkasından dolaşır (data-wrap → keyframe). Yandaki karta tıklama, ← → tuşları (bölüm ekrandayken),
 * paket adları ve mobilde parmakla kaydırma kartı değiştirir.
 * Yandaki kartlar inert: içerikleri ekran okuyucuya ve sekmeye kapalı, öne getirme düğmesi açık.
 */

const pkgs = products.packages;
const n = pkgs.length;

/** Etkin karta göre konum: -1, 0, 1 (3 paket) */
function slotOf(i: number, active: number) {
  let d = (((i - active) % n) + n) % n;
  if (d > n / 2) d -= n;
  return d;
}

const SWIPE = 40; // px

export default function Packages() {
  const [{ active, dir }, setState] = useState({ active: 0, dir: 0 });
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const swiped = useRef(false); // kaydırmanın ardından gelen tıklamayı yut

  const step = (by: number) =>
    setState((p) => ({ active: (((p.active + by) % n) + n) % n, dir: by > 0 ? 1 : -1 }));
  const goTo = (i: number) => {
    const d = slotOf(i, active);
    if (d) step(d);
  };

  useCoverEntry(sectionRef, frameRef);

  // ← →: bölüm ekranın ortasındayken ve odak başka bir denetimde değilken
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const section = sectionRef.current;
      if (!section) return;
      const el = document.activeElement;
      const free = !el || el === document.body || section.contains(el);
      if (!free || listRef.current?.contains(el)) return; // sekme listesi kendi tuşlarını işler
      const r = section.getBoundingClientRect();
      const mid = window.innerHeight / 2;
      if (r.top > mid || r.bottom < mid) return;
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Paket adları: ok tuşları, Home, End
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: active + 1, ArrowLeft: active - 1, ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: n - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const next = ((keys[e.key] % n) + n) % n;
    goTo(next);
    (listRef.current?.children[next] as HTMLElement | undefined)?.focus();
  };

  // Parmakla kaydırma: yatay sürükleme kartları izler, eşik aşılırsa komşuya geçer
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    swiped.current = false;
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const stack = stackRef.current;
    if (!d || !stack || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) < Math.abs(e.clientY - d.y)) return;
    stack.dataset.dragging = "";
    stack.style.setProperty("--drag", `${dx * 0.4}px`);
  };
  const release = () => {
    drag.current = null;
    const stack = stackRef.current;
    if (!stack) return;
    delete stack.dataset.dragging;
    stack.style.setProperty("--drag", "0px");
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    release();
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(e.clientY - d.y)) {
      swiped.current = true;
      step(dx < 0 ? 1 : -1);
    }
  };

  const current = pkgs[active];
  const bg = products.background;

  return (
    <section ref={sectionRef} id={products.id} className={s.section} aria-labelledby="urunler-title">
      <div ref={frameRef} className={s.frame}>
        <div className={s.bg} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={bg.src}
            srcSet={bg.srcSet.map((b) => `${b.src} ${b.w}w`).join(", ")}
            sizes="(max-aspect-ratio: 60/17) 353vh, 100vw"
            width={bg.width}
            height={bg.height}
            alt=""
            loading="lazy"
            decoding="async"
          />
        </div>

        <div className={s.inner}>
          <div className={s.head}>
            <p className={s.label}>{products.label}</p>
            <h2 id="urunler-title" className={s.title}>{products.title}</h2>

            <div ref={listRef} role="tablist" aria-label={products.listAria} className={s.list} onKeyDown={onTabKey}>
              {pkgs.map((p, i) => (
                <button
                  key={p.name}
                  id={`paket-tab-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-controls="paket-panel"
                  tabIndex={i === active ? 0 : -1}
                  className={s.tab}
                  onClick={() => goTo(i)}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          <div className={s.stage}>
            <div
              ref={stackRef}
              className={s.stack}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={release}
            >
              {pkgs.map((p, i) => {
                const slot = slotOf(i, active);
                const side = slot !== 0;
                // Karşı kenara geçen kart: ileri giderken sağa (-1 → 1), geri giderken sola (1 → -1)
                const wrap = dir !== 0 && slot === dir ? (dir > 0 ? "r" : "l") : undefined;
                return (
                  <div key={p.name} className={s.slot} data-slot={slot} data-wrap={wrap}>
                    <article
                      id={side ? undefined : "paket-panel"}
                      role={side ? undefined : "tabpanel"}
                      aria-labelledby={side ? undefined : `paket-tab-${i}`}
                      className={s.card}
                      inert={side}
                    >
                      <div className={s.media}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.image.src}
                          srcSet={`${p.image.small} 480w, ${p.image.src} 800w`}
                          sizes="(max-width: 860px) 72vw, 360px"
                          width={800}
                          height={500}
                          alt={p.image.alt}
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                        />
                      </div>
                      <div className={s.body}>
                        <h3 className={s.name}>
                          {p.href ? <a href={p.href}>{p.name}</a> : p.name}
                        </h3>
                        <p className={s.slogan}>{p.slogan}</p>
                        <p className={s.audience}>{p.audience}</p>
                        <ul className={s.items}>
                          {p.items.map((it) => (
                            <li key={it}>{it}</li>
                          ))}
                        </ul>
                      </div>
                    </article>
                    {side && (
                      <button
                        type="button"
                        className={s.show}
                        aria-label={products.showAria(p.name)}
                        onClick={() => { if (!swiped.current) step(slot); }}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <a
              className={s.cta}
              href={whatsappLink(products.ctaMessage(current.name))}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={products.ctaAria(current.name)}
            >
              {products.cta}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
