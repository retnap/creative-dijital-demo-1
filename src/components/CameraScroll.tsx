"use client";
import { useEffect, useRef } from "react";
import { brand, camera, frameSrc, whatsappLink } from "@/content/site";
import { Eye } from "@/components/Logo";
import { useIstanbulTime } from "@/lib/useIstanbulTime";
import { clamp, prefersReducedMotion, sectionProgress, smooth, subscribe } from "@/lib/ticker";
import s from "./CameraScroll.module.css";

/*
 * Açılış: kontakt baskısı. Kling birleşme videosunun kareleri kaydırdıkça tek bir
 * canvas'a çizilir; parçalar uçup yerine oturur, geri kaydırınca ters oynar.
 * Kadraj CSS'te: .poster (ilk kare) yerleşimi belirler, canvas aynı dikdörtgene çizer.
 * Ayrıntı: docs/13_KameraDizisi.md (K-10)
 */

const { desktop, mobile, mobileQuery } = camera.sequence;
type FrameSet = typeof desktop | typeof mobile;

/** Sağ alttaki filigran yamasının karedeki yeri (oran: x, y, genişlik, yükseklik) */
const PATCH = [0.85, 0.9, 0.15, 0.1] as const;

/** Kalan kareleri kabadan inceye sırala: önce her 8., sonra 4., 2., 1. kare. */
function loadOrder(n: number) {
  const seen = new Set<number>([0, n - 1]);
  const order = [n - 1];
  for (const step of [8, 4, 2, 1]) {
    for (let i = 0; i < n; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }
  }
  return order;
}

export default function CameraScroll() {
  const section = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const time = useIstanbulTime();

  useEffect(() => {
    const el = section.current;
    const canvas = canvasRef.current;
    const poster = posterRef.current;
    const copy = copyRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!el || !canvas || !poster || !copy || !ctx) return;

    const isMobile = window.matchMedia(mobileQuery).matches;
    const set: FrameSet = isMobile ? mobile : desktop;
    const n = set.count;
    const frames: (HTMLImageElement | null)[] = new Array(n).fill(null);
    const reduced = prefersReducedMotion();
    const counters = el.querySelectorAll<HTMLElement>("[data-frame]");
    el.querySelectorAll<HTMLElement>("[data-total]").forEach((t) => { t.textContent = String(n); });

    let drawn = -1;       // canvas'ta çizili kare
    let current = 0;      // yumuşatılmış kare indeksi (ondalıklı)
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
      const label = String(Math.round(want) + 1);
      counters.forEach((t) => { t.textContent = label; });
      if (!canvas.hasAttribute("data-ready")) canvas.setAttribute("data-ready", "");
    };

    const load = (i: number) =>
      new Promise<void>((done) => {
        const img = new Image();
        img.decoding = "async";
        img.src = frameSrc(set, i + 1);
        img.decode().then(() => { frames[i] = img; drawn = -1; }, () => {}).finally(done);
      });

    // Hareketi azalt: yapışkan alan yok, doğrudan son kare + metin
    if (reduced) {
      copy.style.opacity = "1";
      load(n - 1).then(() => draw(n - 1));
      const onResize = () => { sizeDirty = true; drawn = -1; draw(n - 1); };
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }

    // İlk kare: poster zaten yüklendiyse onu kullan
    const usePoster = () => { frames[0] = poster; drawn = -1; };
    if (poster.complete && poster.naturalWidth && poster.currentSrc.includes(set.dir)) usePoster();
    else load(0);

    // Kalanlar: sahne görünüme yaklaşınca, aynı anda en fazla 4 istek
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
    const near = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { startLoading(); near.disconnect(); } },
      { rootMargin: "100% 0px" },
    );
    near.observe(el);
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    seen.observe(el);

    const onResize = () => { sizeDirty = true; drawn = -1; };
    window.addEventListener("resize", onResize);

    let lastCopy = -1;
    const unsub = subscribe(() => {
      if (!visible) return;
      const p = sectionProgress(el);
      // Birleşme ilerlemenin ilk %85'inde biter; kalan kısımda son kare durur
      const target = clamp(p / 0.85) * (n - 1);
      current += (target - current) * 0.35;
      if (Math.abs(target - current) < 0.02) current = target;
      draw(Math.round(current));

      const o = smooth((p - 0.8) / 0.2);
      if (o !== lastCopy) {
        lastCopy = o;
        copy.style.opacity = String(o);
        copy.style.transform = `translate3d(0, ${(1 - o) * 24}px, 0)`;
      }
    });

    return () => {
      unsub();
      near.disconnect();
      seen.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section ref={section} className={s.section} aria-labelledby="hero-title">
      <div className={s.scene}>
        <picture>
          <source media={mobileQuery} srcSet={frameSrc(mobile, 1)} width={mobile.width} height={mobile.height} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={posterRef}
            className={s.poster}
            src={frameSrc(desktop, 1)}
            width={desktop.width}
            height={desktop.height}
            alt=""
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <canvas ref={canvasRef} className={s.canvas} role="img" aria-label={camera.alt} />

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
          <a className={s.cta} href={whatsappLink(brand.ctaMessage)} target="_blank" rel="noopener" aria-label={brand.ctaAria}>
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
