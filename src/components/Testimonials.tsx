"use client";
import { useEffect, useRef, useState } from "react";
import { reviews, testimonials } from "@/content/site";
import { useCoverEntry } from "@/lib/cover";
import { prefersReducedMotion, smooth } from "@/lib/ticker";
import s from "./Testimonials.module.css";

/*
 * Müşteri yorumları (K-18). Ürünlerimiz'in üstüne biner (lib/cover.ts; Ürünlerimiz yapışık kalıp
 * geri çekilir). Koyu, ekranı kaplayan kart yapışık kalır; içinde three.js sahnesi (reviewScene.ts):
 * yorum kartları ve desenli karolar dönen halkada, kaydırınca kartlar tek destede birleşir.
 * Sahne bölüm görünüme yaklaşınca (1,5 ekran önce) dinamik import edilir.
 * Yorumların metni her zaman HTML listesinde: sahne modunda ekran okuyucuya açık ama görünmez,
 * ızgara modunda (hareketi azalt ya da WebGL yok) görünür kartlar olarak düz ızgarada.
 */

export default function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const [grid, setGrid] = useState(false);

  useCoverEntry(sectionRef, cardRef);

  useEffect(() => {
    const section = sectionRef.current;
    const card = cardRef.current;
    const canvas = canvasRef.current;
    const head = headRef.current;
    if (!section || !card || !canvas || !head) return;
    if (prefersReducedMotion()) {
      // Tarayıcı tercihi yalnızca istemcide bilinir
      setGrid(true);
      return;
    }

    let alive = true;
    let destroy: (() => void) | undefined;
    let shown = "";
    // Başlık birleşme başlarken söner
    const onProgress = (p: number) => {
      const o = (1 - smooth((p - 0.08) / 0.14)).toFixed(3);
      if (o === shown) return;
      shown = o;
      head.style.opacity = o;
    };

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
          mobileCards: reviews.mobileCards,
          fog: getComputedStyle(card).backgroundColor,
          onProgress,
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
      head.style.opacity = "";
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
      <div ref={cardRef} className={s.card}>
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
