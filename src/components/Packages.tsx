"use client";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { products } from "@/content/site";
import { useCoverEntry, useRecede } from "@/lib/cover";
import { SELECT_PACKAGE } from "@/lib/select";
import { Arrow } from "./Arrow";
import { ShootIcon } from "./ShootIcon";
import s from "./Packages.module.css";

/*
 * Ürünlerimiz (K-16, K-17). Hakkımızda'nın üstüne biner (lib/cover.ts; Hakkımızda yapışık kalıp geri
 * çekilir). Arka planda soluklaştırılmış gün batımı. Etiket, başlık ve kısa açıklama orta üstte,
 * altında büyük kart yelpazesi.
 * Üç paket kartı aynı anda DOM'da; konumu (etkin olana uzaklığı) data-slot ile CSS'ten gelir.
 * Kart değişince komşular transform geçişiyle kayar; karşı kenara geçen kart ortadakinin
 * arkasından dolaşır (data-wrap → keyframe). Yandaki karta tıklama, ← → tuşları (bölüm ekrandayken)
 * ve mobilde parmakla kaydırma kartı değiştirir.
 * Yandaki kartlar inert: içerikleri ekran okuyucuya ve sekmeye kapalı, öne getirme düğmesi açık.
 * Kartta numara, ad, slogan, çekim rozeti (K-30), kimler için (Premium'da vurgulu çekim cümlesi, K-40), öne çıkan 5 madde, kamera karesi.
 * "Detayları gör": paket sayfasına gider (K-30); products.detailsLive false olursa hiçbir yere gitmeyen düğme.
 * Yorumlar gelirken çerçeve yapışık kalır ve geri çekilir (K-18, lib/cover.ts).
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
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const swiped = useRef(false); // kaydırmanın ardından gelen tıklamayı yut

  const step = (by: number) =>
    setState((p) => ({ active: (((p.active + by) % n) + n) % n, dir: by > 0 ? 1 : -1 }));
  useCoverEntry(sectionRef, frameRef);
  useRecede(sectionRef, frameRef);

  // Footer'daki paket bağlantısı: sayfa bölüme kayarken o paket öne gelir (K-22)
  useEffect(() => {
    const on = (e: Event) => {
      const i = (e as CustomEvent<number>).detail;
      if (!Number.isInteger(i)) return;
      setState((p) => (p.active === i ? p : { active: i, dir: 1 }));
    };
    window.addEventListener(SELECT_PACKAGE, on);
    return () => window.removeEventListener(SELECT_PACKAGE, on);
  }, []);

  // ← →: bölüm ekranın ortasındayken ve odak başka bir denetimde değilken
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const section = sectionRef.current;
      if (!section) return;
      const el = document.activeElement;
      const free = !el || el === document.body || section.contains(el);
      if (!free) return;
      const r = section.getBoundingClientRect();
      const mid = window.innerHeight / 2;
      if (r.top > mid || r.bottom < mid) return;
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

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

  const bg = products.background;
  const live = products.detailsLive;

  return (
    <section ref={sectionRef} id={products.id} className={s.section} aria-labelledby="urunler-title">
      <div ref={frameRef} className={s.frame} data-nav-tone="dark">
        <div className={s.bg} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={bg.src}
            srcSet={bg.srcSet.map((b) => `${b.src} ${b.w}w`).join(", ")}
            sizes="(max-aspect-ratio: 16/9) 178vh, 100vw"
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
            <p className={s.intro}>{products.intro}</p>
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
                      className={s.card}
                      data-tone={p.tone}
                      inert={side}
                    >
                      <h3 className={s.name}>
                        <span className={s.num}>{p.num}</span>
                        {p.name}
                      </h3>
                      <p className={s.slogan}>{p.slogan}</p>
                      <p className={s.shoot}>
                        <ShootIcon className={s.shootIcon} />
                        {p.shoot}
                      </p>
                      {p.audience && <p className={s.audience}>{p.audience}</p>}
                      {/* Premium (K-40): kimler için cümlesinin yerinde vurgulu çekim cümlesi; bağlantı detay sayfasında */}
                      {p.highlight && <p className={s.highlight}>{p.highlight.text}</p>}
                      <ul className={s.items}>
                        {p.card.map((it) => (
                          <li key={it}>{it}</li>
                        ))}
                      </ul>
                      <div className={s.media}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.image.src}
                          srcSet={`${p.image.small} 480w, ${p.image.src} 800w`}
                          sizes="(max-width: 860px) 76vw, 420px"
                          width={800}
                          height={500}
                          alt={p.image.alt}
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                        />
                      </div>
                      {live ? (
                        <a className={s.details} href={p.href} aria-label={products.detailsAria(p.name)}>
                          {products.details}
                          <Arrow className={s.arrow} />
                        </a>
                      ) : (
                        <button type="button" className={s.details} aria-label={products.detailsAria(p.name)} aria-disabled="true">
                          {products.details}
                          <Arrow className={s.arrow} />
                        </button>
                      )}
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
          </div>
        </div>
      </div>
    </section>
  );
}

