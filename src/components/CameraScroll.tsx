"use client";
import { useEffect, useRef } from "react";
import { brand, camera, frameSrc, whatsappLink } from "@/content/site";
import { Eye } from "@/components/Logo";
import { useIstanbulTime } from "@/lib/useIstanbulTime";
import { clamp, prefersReducedMotion, smooth, subscribe } from "@/lib/ticker";
import s from "./CameraScroll.module.css";

/*
 * Açılış: kontakt baskısı. Sayfa birleşik kamerayla açılır (net fotoğraf, .poster);
 * kaydırınca Kling dizisi ters oynar ve parçalar dağılır (K-11). Kadraj CSS'te:
 * .poster yerleşimi belirler, canvas aynı dikdörtgene çizer. Sahnenin son 100svh'ında
 * alttaki bölüm sabit sahnenin üstüne kayar (bkz. .section margin-bottom).
 * Ayrıntı: docs/13_KameraDizisi.md (K-10, K-11)
 */

const { desktop, mobile, mobileQuery } = camera.sequence;
type FrameSet = typeof desktop | typeof mobile;

/** Sağ alttaki filigran yamasının karedeki yeri (oran: x, y, genişlik, yükseklik) */
const PATCH = [0.85, 0.9, 0.15, 0.1] as const;

/** Zaman çizelgesi (animasyon ilerlemesi a: 0–1, örtülme hariç) */
const FADE_IN = 0.05;   // fotoğraf → canvas
const COPY_OUT = 0.06;  // başlık, alt cümle, buton söner
const SPLIT_END = 0.92; // dağılma biter, kalan kısımda son kare durur

/** Kareleri kabadan inceye sırala; birleşik uçtan (n-1) başla. */
function loadOrder(n: number) {
  const seen = new Set<number>([n - 1]);
  const order: number[] = [];
  for (const step of [8, 4, 2, 1]) {
    for (let i = n - 1; i >= 0; i -= step) if (!seen.has(i)) { seen.add(i); order.push(i); }
  }
  return order;
}

export default function CameraScroll() {
  const section = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const time = useIstanbulTime();

  useEffect(() => {
    const el = section.current;
    const scene = sceneRef.current;
    const canvas = canvasRef.current;
    const poster = posterRef.current;
    const copy = copyRef.current;
    const cta = ctaRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!el || !scene || !canvas || !poster || !copy || !cta || !ctx) return;
    const isMobile = window.matchMedia(mobileQuery).matches;
    const set: FrameSet = isMobile ? mobile : desktop;
    const n = set.count;
    const frames: (HTMLImageElement | null)[] = new Array(n).fill(null);
    const counters = el.querySelectorAll<HTMLElement>("[data-frame]");
    el.querySelectorAll<HTMLElement>("[data-total]").forEach((t) => { t.textContent = String(n); });
    if (prefersReducedMotion()) return; // Hareketi azalt: CSS'teki fotoğraf + metin yeter

    let drawn = -1;       // canvas'ta çizili kare
    let current = n - 1;  // yumuşatılmış kare indeksi (ondalıklı)
    let visible = true;
    let sizeDirty = true;
    const film = getComputedStyle(el).backgroundColor;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      sizeDirty = false;
      drawn = -1;
    };

    /** İstenen kare yoksa en yakın yüklenmiş kare */
    const nearest = (i: number) => {
      for (let d = 0; d < n; d++) {
        if (frames[i - d]) return i - d;
        if (frames[i + d]) return i + d;
      }
      return -1;
    };

    const draw = (want: number) => {
      if (sizeDirty) resize();
      const i = nearest(want);
      if (i < 0 || i === drawn) return;
      const img = frames[i]!;
      // Kadraj: poster'ın CSS'teki dikdörtgeni, canvas koordinatına çevrilmiş
      const c = canvas.getBoundingClientRect();
      const r = poster.getBoundingClientRect();
      const k = canvas.width / c.width;
      ctx.fillStyle = film;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const x = (r.left - c.left) * k, y = (r.top - c.top) * k, w = r.width * k, h = r.height * k;
      ctx.drawImage(img, x, y, w, h);
      // Filigranı örten yama zeminden ~3 ton farklı; her karede boş zemin, zemin rengiyle kapat
      const [px, py, pw, ph] = PATCH;
      ctx.fillRect(x + px * w, y + py * h, pw * w, ph * h);
      drawn = i;
      // Kenar baskısı kaydırmayla ileri sayar: birleşik = 1
      const label = String(n - want);
      counters.forEach((t) => { t.textContent = label; });
    };

    const load = (i: number) =>
      new Promise<void>((done) => {
        const img = new Image();
        img.decoding = "async";
        img.src = frameSrc(set, i + 1);
        img.decode().then(() => { frames[i] = img; drawn = -1; }, () => {}).finally(done);
      });

    // Birleşik kare (n-1): net fotoğrafın kendisi; geçişte fark görünmez
    const usePoster = () => { frames[n - 1] = poster; drawn = -1; };

    // Kalanlar fotoğraftan sonra, aynı anda en fazla 4 istek (LCP önce)
    let started = false;
    const startLoading = () => {
      if (started) return;
      started = true;
      const queue = loadOrder(n);
      const worker = async () => {
        while (queue.length) {
          const i = queue.shift()!;
          if (!frames[i]) await load(i);
        }
      };
      for (let w = 0; w < 4; w++) worker();
    };
    const onPoster = () => { usePoster(); startLoading(); };
    if (poster.complete && poster.naturalWidth) onPoster();
    else {
      poster.addEventListener("load", onPoster, { once: true });
      poster.addEventListener("error", () => { load(n - 1); startLoading(); }, { once: true });
    }

    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    seen.observe(el);

    const onResize = () => { sizeDirty = true; drawn = -1; };
    window.addEventListener("resize", onResize);

    let last = "";
    const unsub = subscribe(() => {
      if (!visible) return;
      const vh = window.innerHeight;
      const scrolled = -el.getBoundingClientRect().top;
      const range = Math.max(1, el.offsetHeight - vh);
      // Son vh: alttaki bölüm sahnenin üstüne kayar (örtülme)
      const coverStart = Math.max(1, range - vh);
      const a = clamp(scrolled / coverStart);
      const cover = clamp((scrolled - coverStart) / vh);

      const target = (1 - clamp((a - FADE_IN) / (SPLIT_END - FADE_IN))) * (n - 1);
      current += (target - current) * 0.35;
      if (Math.abs(target - current) < 0.02) current = target;
      draw(Math.round(current));

      const fade = smooth(a / FADE_IN);
      const o = 1 - smooth(a / COPY_OUT);
      const key = `${drawn >= 0}|${fade}|${o}|${cover}`;
      if (key === last) return;
      last = key;
      canvas.style.opacity = drawn < 0 ? "0" : String(fade);
      copy.style.opacity = String(o);
      copy.style.transform = `translate3d(0, ${(o - 1) * 24}px, 0)`;
      cta.style.opacity = String(o);
      const hidden = o < 0.01 ? "hidden" : "";
      copy.style.visibility = hidden;
      cta.style.visibility = hidden;
      // Örtülürken sahne hafifçe geri çekilir ve kararır
      scene.style.transform = cover ? `translate3d(0, ${-cover * 12}vh, 0)` : "";
      scene.style.opacity = cover ? String(1 - cover * 0.6) : "";
    });

    return () => {
      unsub();
      seen.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section ref={section} className={s.section} aria-labelledby="hero-title">
      <div ref={sceneRef} className={s.scene}>
        <picture>
          <source media={mobileQuery} srcSet={camera.still.mobile} width={camera.still.width / 2} height={camera.still.height / 2} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={posterRef}
            className={s.poster}
            src={camera.still.desktop}
            width={camera.still.width}
            height={camera.still.height}
            alt={camera.alt}
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <canvas ref={canvasRef} className={s.canvas} aria-hidden="true" />

        <div className={s.rebateTop} aria-hidden="true">
          <span>{camera.rebate.roll}</span>
          <span className={s.mark}>
            <svg viewBox="0 0 8 10"><path d="M0 0L8 5L0 10Z" /></svg>
            <span><span data-frame>1</span>A</span>
          </span>
          <span>{camera.rebate.city} {time}</span>
        </div>

        <header className={s.bar}>
          <a href="#" className={s.logo} aria-label={brand.name}>
            <Eye className={s.eye} inner="#050505" />
            <span>{brand.wordmark}<b>.</b></span>
          </a>
          <a ref={ctaRef} className={s.cta} href={whatsappLink(brand.ctaMessage)} target="_blank" rel="noopener" aria-label={brand.ctaAria}>
            {brand.cta}
          </a>
        </header>

        <div ref={copyRef} className={s.copy}>
          <h1 id="hero-title" className={s.title}>{camera.headline}</h1>
          <p className={s.lede}>{camera.lede}</p>
        </div>

        <div className={s.rebateBottom} aria-hidden="true">
          <span className={s.count}>
            {camera.rebate.frameWord} <span data-frame>1</span> / <span data-total>{desktop.count}</span>
          </span>
        </div>
      </div>
    </section>
  );
}
