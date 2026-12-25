"use client";
import { useEffect, useRef } from "react";
import { about, aboutPage, brand, whatsappLink } from "@/content/site";
import { useCoverEntry, useRecede } from "@/lib/cover";
import { useInView } from "@/lib/useInView";
import { clamp, prefersReducedMotion, subscribe } from "@/lib/ticker";
import { Arrow } from "./Arrow";
import { Eye } from "./Logo";
import s from "./About.module.css";

/*
 * "Peki biz kimiz?" (K-15). Hizmetler'in üstüne biner (lib/cover.ts; Hizmetler yapışık kalıp geri
 * çekilir). Kartın içinde manzaranın çimenli alt kısmı, onun üstünde içeride beyaz panel: solda
 * başlık, iki paragraf, WhatsApp butonu; sağda üst üste iki fotoğraf; altta çalışma adımları.
 * Kesik çizgi: panelin dışından (sol boşluk) girer, butonun altından geçip fotoğraflara varır.
 * Yol gerçek yerleşimden (panel, buton, fotoğraflar, adımlar) hesaplanır, boyut değişince yeniden
 * kurulur. Kaydırdıkça maskeyle çizilir; ucunda turuncu göz durur. ≤ 860 px'te gizli.
 * Ürünlerimiz gelirken kart yapışık kalır ve geri çekilir (K-16, lib/cover.ts).
 */

const MOBILE = "(max-width: 860px)";

type Pt = [number, number];

/** Noktalardan geçen yumuşak eğri (Catmull-Rom → kübik Bézier) */
function curve(pts: Pt[]) {
  const p = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  // Görseller bölüm bir ekran kala yüklenir: tarayıcının tembel yükleme eşiği açılışta indirip
  // LCP ile yarıştırıyordu (K-20)
  const near = useInView(sectionRef, { rootMargin: "100% 0px" });
  const cardRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const photosRef = useRef<HTMLDivElement>(null);
  const processRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const maskRef = useRef<SVGPathElement>(null);
  const eyeRef = useRef<HTMLSpanElement>(null);

  useCoverEntry(sectionRef, cardRef);
  useRecede(sectionRef, cardRef);

  // Kesik çizgi: yolu kur, kaydırmaya göre çiz
  useEffect(() => {
    const section = sectionRef.current;
    const card = cardRef.current;
    const panel = panelRef.current;
    const cta = ctaRef.current;
    const photos = photosRef.current;
    const process = processRef.current;
    const svg = svgRef.current;
    const trail = trailRef.current;
    const mask = maskRef.current;
    const eye = eyeRef.current;
    if (!section || !card || !panel || !cta || !photos || !process || !svg || !trail || !mask || !eye) return;

    const mq = window.matchMedia(MOBILE);
    const still = prefersReducedMotion();
    let length = 0;
    let shown = -1;   // çizili oran (yumuşatılmış)
    let drawn = "";   // son yazılan durum

    const build = () => {
      if (mq.matches) { length = 0; return; }
      const c = card.getBoundingClientRect();
      const rel = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { l: r.left - c.left, t: r.top - c.top, r: r.right - c.left, b: r.bottom - c.top, w: r.width, h: r.height };
      };
      const P = rel(panel), B = rel(cta), F = rel(photos), S = rel(process);
      const gap = Math.max(24, S.t - B.b); // buton ile adımlar arası
      const pts: Pt[] = [
        [P.l * 0.34, P.t - Math.min(48, P.t * 0.45)],          // panelin dışında, sol üst boşluk
        [P.l * 0.58, P.t + (B.t - P.t) * 0.55],                // sol boşlukta aşağı iner
        [P.l + 26, B.b + gap * 0.42],                          // panele girer
        [B.r + (F.l - B.r) * 0.38, S.t - gap * 0.3],           // butonun altından geçer
        [F.l - 32, F.t + F.h * 0.76],                          // fotoğraflara doğru yükselir
      ];
      svg.setAttribute("viewBox", `0 0 ${c.width.toFixed(0)} ${c.height.toFixed(0)}`);
      const d = curve(pts);
      trail.setAttribute("d", d);
      mask.setAttribute("d", d);
      length = trail.getTotalLength();
      mask.style.strokeDasharray = `${length} ${length}`;
      drawn = "";
    };

    const paint = (p: number) => {
      if (!length) return;
      const key = p.toFixed(3);
      if (key === drawn) return;
      drawn = key;
      mask.style.strokeDashoffset = String(length * (1 - p));
      const pt = trail.getPointAtLength(length * p);
      eye.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0)`;
      eye.style.opacity = p > 0.02 ? "1" : "0";
    };

    build();
    const ro = new ResizeObserver(() => { build(); paint(shown < 0 ? 0 : shown); });
    ro.observe(card);
    ro.observe(panel);
    document.fonts?.ready.then(() => { build(); paint(Math.max(0, shown)); });
    const onMq = () => { build(); paint(Math.max(0, shown)); };
    mq.addEventListener("change", onMq);

    if (still) {
      shown = 1;
      paint(1);
      return () => { ro.disconnect(); mq.removeEventListener("change", onMq); };
    }

    // Kart ekranın %85'inden yukarı çıkarken çizilir, yerine oturduğunda tamamlanır
    const unsub = subscribe(() => {
      if (!length) return;
      const vh = window.innerHeight;
      const top = section.getBoundingClientRect().top;
      if (top > vh && shown <= 0) return;
      const target = clamp((vh * 0.85 - top) / (vh * 0.85 - 24));
      shown = shown < 0 ? target : shown + (target - shown) * 0.18;
      if (Math.abs(target - shown) < 0.001) shown = target;
      paint(shown);
    });
    return () => {
      unsub();
      ro.disconnect();
      mq.removeEventListener("change", onMq);
    };
  }, []);

  const { background: bg, photos: ph } = about;

  return (
    <section ref={sectionRef} id={about.id} className={s.section} aria-labelledby="hakkimizda-title">
      <div ref={cardRef} className={s.card} data-nav-tone="light">
        <picture className={s.bg} aria-hidden="true">
          <source media={MOBILE} srcSet={near ? bg.mobile.src : undefined} width={bg.mobile.width} height={bg.mobile.height} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={near ? bg.src : undefined}
            srcSet={near ? bg.srcSet.map((b) => `${b.src} ${b.w}w`).join(", ") : undefined}
            sizes="(max-aspect-ratio: 4/1) 415vh, 100vw"
            width={bg.width}
            height={bg.height}
            alt=""
            loading="lazy"
            decoding="async"
          />
        </picture>

        <svg ref={svgRef} className={s.trail} aria-hidden="true" preserveAspectRatio="xMinYMin meet">
          <defs>
            <mask id="hakkimizda-iz" maskUnits="userSpaceOnUse">
              <path ref={maskRef} className={s.trailMask} />
            </mask>
          </defs>
          <path ref={trailRef} className={s.trailLine} mask="url(#hakkimizda-iz)" />
        </svg>

        <div ref={panelRef} className={s.panel}>
          <div className={s.intro}>
            <div className={s.text}>
              <h2 id="hakkimizda-title" className={s.title}>{about.title}</h2>
              {about.paragraphs.map((p) => (
                <p key={p.slice(0, 24)} className={s.para}>{p}</p>
              ))}
              <div className={s.actions}>
                <a
                  ref={ctaRef}
                  className={s.cta}
                  href={whatsappLink(brand.ctaMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={about.ctaAria}
                >
                  {about.cta}
                </a>
                {/* Hakkımızda sayfası (K-24) */}
                <a className={s.story} href={aboutPage.path}>
                  {aboutPage.homeLink}
                  <Arrow className={s.storyArrow} />
                </a>
              </div>
            </div>

            <div ref={photosRef} className={s.photos}>
              <figure className={s.back}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={near ? ph.back.src : undefined}
                  srcSet={near ? `${ph.back.small} 480w, ${ph.back.src} 800w` : undefined}
                  sizes="(max-width: 860px) 62vw, 330px"
                  width={ph.back.width}
                  height={ph.back.height}
                  alt={ph.back.alt}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
              <figure className={s.front}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={near ? ph.front.src : undefined}
                  srcSet={near ? `${ph.front.small} 400w, ${ph.front.src} 640w` : undefined}
                  sizes="(max-width: 860px) 46vw, 250px"
                  width={ph.front.width}
                  height={ph.front.height}
                  alt={ph.front.alt}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </div>
          </div>

          <div ref={processRef} className={s.process}>
            <h3 className={s.processTitle}>{about.process.title}</h3>
            <ol className={s.steps}>
              {about.process.steps.map((st, i) => (
                <li key={st.title} className={s.step}>
                  <span className={s.num} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <strong className={s.stepTitle}>{st.title}</strong>
                  <span className={s.stepText}>{st.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <span ref={eyeRef} className={s.eye} aria-hidden="true">
          <Eye inner="#fff" />
        </span>
      </div>
    </section>
  );
}
