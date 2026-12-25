"use client";
import { useEffect, useRef, useState } from "react";
import { reviews, testimonials } from "@/content/site";
import { useCoverEntry, useRecede } from "@/lib/cover";
import { prefersReducedMotion } from "@/lib/ticker";
import s from "./Testimonials.module.css";

/*
 * Müşteri yorumları (K-18, halka K-21). Ürünlerimiz'in üstüne biner (lib/cover.ts). Koyu, ekranı
 * kaplayan kart yapışık kalır; içinde three.js sahnesi (reviewScene.ts): yorum kartları ve desenli
 * karolar eğik, dönen bir silindirde. Aşağı kaydırdıkça halka dönerek yorumları öne getirir, sonra
 * başlık söner ve kartlar tek desteye toplanır; deste
 * yapışık alan bitmeden oturur ve sabit durur. Sahne yalnızca dikey sayfa kaydırmasını okur;
 * yatay giriş, tuş ya da gösterge yok.
 *
 * Sahne bölüm görünüme yaklaşınca (1,5 ekran önce) dinamik import edilir. Yorumların metni her zaman
 * HTML listesinde: sahne modunda ekran okuyucuya açık ama görünmez; ızgara modunda (hareketi azalt ya
 * da WebGL yok) görünür kartlar olarak düz ızgarada.
 */

export default function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const [grid, setGrid] = useState(false);

  useCoverEntry(sectionRef, cardRef);
  useRecede(sectionRef, cardRef); // Referanslar gelirken (K-23)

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
        const d = await initReviewScene(canvas, section, testimonials, {
          fog: getComputedStyle(card).backgroundColor,
          title: headRef.current,
        });
        if (alive) destroy = d;
        else d(); // kurulum sürerken bileşen kalktı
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

  return (
    <section
      ref={sectionRef}
      id={reviews.id}
      className={s.section}
      data-mode={grid ? "grid" : "scene"}
      aria-labelledby="yorumlar-title"
    >
      <div ref={cardRef} className={s.card} data-nav-tone="dark">
        <canvas ref={canvasRef} className={s.canvas} aria-hidden="true" />
        <div ref={headRef} className={s.head}>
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
      </div>
    </section>
  );
}
