"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { preload } from "react-dom";
import { camera, frameSrc, quote, whatsappLink } from "@/content/site";
import { clamp, prefersReducedMotion, smooth, subscribe } from "@/lib/ticker";
import { coverProgress, recede } from "@/lib/cover";
import s from "./CameraScroll.module.css";

/*
 * Açılış. Sayfa birleşik kamerayla açılır (net görsel, .poster); kaydırınca Veo dizisi
 * ters oynar ve parçalar dağılır (K-11, K-33). Kaydırma üç eşit aşamaya bölünür, her aşamada
 * camera.steps'ten başlık ve açıklama değişir (K-13). Kadraj CSS'te:
 * .poster yerleşimi belirler, canvas aynı dikdörtgene çizer; dikey ekranda .melt karenin üst ve alt
 * kenarını sahne zeminine (--set) eritir.
 * Sahnenin son 100svh'ında Hizmetler kartı yapışkan sahnenin üstüne biner (bkz. .section
 * margin-bottom): sahne %40'a kadar kararır ve %96'ya küçülür, metin kart değmeden söner (K-14).
 * Geri çekilme Hizmetler → Hakkımızda geçişiyle aynı koddan gelir: lib/cover.ts (K-15).
 * Ayrıntı: docs/13_KameraDizisi.md (K-10, K-11, K-13, K-14, K-33)
 */

const { desktop, mobile, mobileQuery } = camera.sequence;
type FrameSet = typeof desktop | typeof mobile;
const { zoom } = camera;
type Box = { x: readonly number[]; y: readonly number[] };

/** Kare oranı (yükseklik / genişlik) */
const AR = 9 / 16;

/**
 * Dikey mobil kadraj (K-34). Odak kutusu ekran genişliğinin zoom.fill kadarını doldurur
 * (yükseklik menünün altıyla zoom.band arasına sığmazsa ona göre küçülür). Karenin üst kenarı hiçbir
 * zaman ekranın içine girmez (top ≤ 0). Birleşik kutunun alt kenarı ekranın zoom.band'ine oturur.
 * Aynı formül CSS'te .poster için (--z* değişkenleri) yazılı; açılış görseli canvas'la aynı yerde durur.
 */
const frameWidth = (b: Box, vw: number, vh: number) =>
  Math.min(
    (zoom.fill * vw) / (b.x[1] - b.x[0]),
    (zoom.band * vh - zoom.navSpace) / ((b.y[1] - b.y[0]) * AR),
  );
/** Kutunun ekrandaki dikey merkezi: alt kenar band'de, kare üstten boşluk bırakmayacak şekilde */
const boxCenterY = (b: Box, vw: number, vh: number) => {
  const W = frameWidth(b, vw, vh);
  const top = Math.min(0, zoom.band * vh - b.y[1] * AR * W);
  return top + ((b.y[0] + b.y[1]) / 2) * AR * W;
};
const lerp = (p: number, q: number, t: number) => p + (q - p) * t;
/** Erime degradesinin durakları (konum, örtücülük); CSS'teki .melt ile aynı */
const MELT = [[0, 0], [0.35, 0.35], [0.65, 0.75], [1, 1]] as const;

/** CSS'e giden odak değişkenleri: birleşik kutu (açılış görseli bununla yerleşir) */
const j = zoom.joined;
const zoomVars = {
  "--zf": zoom.fill,
  "--zb": zoom.band,
  "--zn": `${zoom.navSpace}px`,
  "--zjw": j.x[1] - j.x[0],
  "--zjh": j.y[1] - j.y[0],
  "--zjcx": (j.x[0] + j.x[1]) / 2,
  "--zjy1": j.y[1],
} as CSSProperties;

/** Zaman çizelgesi (animasyon ilerlemesi a: 0–1, örtülme hariç) */
const FADE_IN = 0.05;   // fotoğraf → canvas
const STEPS = camera.steps.length; // metin aşamaları: ilerleme eşit dilimlere bölünür
const SPLIT_END = 0.92; // dağılma biter, kalan kısımda son kare durur

/**
 * Kareleri kabadan inceye sırala; birleşik uçtan (n-1) başla. stride 2 ise (veri tasarrufu)
 * yalnızca birleşik uçtan sayılan her 2. kare yüklenir; aradakiler en yakın kareyle çizilir.
 */
function loadOrder(n: number, stride = 1) {
  const seen = new Set<number>([n - 1]);
  const order: number[] = [];
  for (const step of [8, 4, 2, 1].filter((st) => st >= stride)) {
    for (let i = n - 1; i >= 0; i -= step) if (!seen.has(i)) { seen.add(i); order.push(i); }
  }
  return order;
}

/** Tarayıcının veri tasarrufu ayarı (Network Information API; yoksa kapalı sayılır) */
const saveData = () =>
  (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

export default function CameraScroll() {
  // Açılış fotoğrafı (LCP) <head> içinde önceden yüklenir: gömülü CSS'i beklemeden istenir (K-20)
  preload(camera.still.mobile, { as: "image", fetchPriority: "high", media: mobileQuery });
  preload(camera.still.desktop, { as: "image", fetchPriority: "high", media: `not all and ${mobileQuery}` });
  const section = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = section.current;
    const scene = sceneRef.current;
    const canvas = canvasRef.current;
    const poster = posterRef.current;
    const copy = copyRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!el || !scene || !canvas || !poster || !copy || !ctx) return;
    const isMobile = window.matchMedia(mobileQuery).matches;
    const set: FrameSet = isMobile ? mobile : desktop;
    const n = set.count;
    const frames: (HTMLImageElement | null)[] = new Array(n).fill(null);
    const steps = Array.from(copy.children) as HTMLElement[];
    if (prefersReducedMotion()) return; // Hareketi azalt: CSS'teki fotoğraf + metin yeter

    let drawn = -1;       // canvas'ta çizili kare
    let current = n - 1;  // yumuşatılmış kare indeksi (ondalıklı)
    let visible = true;
    let sizeDirty = true;
    let copyBottom = 0;   // metin bloğunun alt kenarı, sahnenin üstünden (px)
    const ground = getComputedStyle(scene).backgroundColor; // --set: karenin dışında kalan alan
    const groundA = (o: number) => ground.replace(/^rgba?\(([^,]+),([^,]+),([^,)]+).*$/, `rgba($1,$2,$3,${o})`);
    // Dikey mobil kadraj (K-34): odak kutusu kaydırmayla birleşikten parçalanmışa geçer
    let zoomed = false;
    let sw = 0, sh = 0;   // sahne boyutu (CSS px)
    let cyJ = 0, cyS = 0; // iki uçta kutunun dikey merkezi
    let drawnU = -1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      copyBottom = copy.offsetTop + copy.offsetHeight;
      zoomed = window.matchMedia(zoom.query).matches;
      sw = scene.clientWidth;
      sh = scene.clientHeight;
      cyJ = boxCenterY(zoom.joined, sw, sh);
      cyS = boxCenterY(zoom.split, sw, sh);
      sizeDirty = false;
      drawn = -1;
    };

    /** Kadraj, u: 0 birleşik → 1 parçalanmış. Karenin sahnedeki dikdörtgeni ve kutunun alt kenarı (CSS px). */
    const zoomRect = (u: number) => {
      const { joined: a, split: b } = zoom;
      const box = { x: [lerp(a.x[0], b.x[0], u), lerp(a.x[1], b.x[1], u)], y: [lerp(a.y[0], b.y[0], u), lerp(a.y[1], b.y[1], u)] };
      const W = frameWidth(box, sw, sh);
      const H = W * AR;
      const top = Math.min(0, lerp(cyJ, cyS, u) - ((box.y[0] + box.y[1]) / 2) * H);
      return { x: sw / 2 - ((box.x[0] + box.x[1]) / 2) * W, y: top, w: W, h: H, boxBottom: top + box.y[1] * H };
    };

    /** İstenen kare yoksa en yakın yüklenmiş kare */
    const nearest = (i: number) => {
      for (let d = 0; d < n; d++) {
        if (frames[i - d]) return i - d;
        if (frames[i + d]) return i + d;
      }
      return -1;
    };

    const draw = (want: number, u = 0) => {
      if (sizeDirty) resize();
      const i = nearest(want);
      if (i < 0 || (i === drawn && (!zoomed || u === drawnU))) return;
      const img = frames[i]!;
      if (zoomed) {
        const k = canvas.width / sw;
        const r = zoomRect(u);
        ctx.fillStyle = ground;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, r.x * k, r.y * k, r.w * k, r.h * k);
        // Karenin altı, kutunun alt kenarından karenin alt kenarına kadar zemine erir
        const y0 = r.boxBottom * k, y1 = (r.y + r.h) * k;
        const g = ctx.createLinearGradient(0, y0, 0, y1);
        for (const [at, o] of MELT) g.addColorStop(at, groundA(o));
        ctx.fillStyle = g;
        ctx.fillRect(0, y0, canvas.width, y1 - y0 + 1);
        drawn = i;
        drawnU = u;
        return;
      }
      // Kadraj: poster'ın CSS'teki dikdörtgeni, canvas koordinatına çevrilmiş
      const c = canvas.getBoundingClientRect();
      const r = poster.getBoundingClientRect();
      const k = canvas.width / c.width;
      ctx.fillStyle = ground;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, (r.left - c.left) * k, (r.top - c.top) * k, r.width * k, r.height * k);
      drawn = i;
    };

    const load = (i: number) =>
      new Promise<void>((done) => {
        const img = new Image();
        img.decoding = "async";
        img.src = frameSrc(set, i + 1);
        img.decode().then(() => { frames[i] = img; drawn = -1; }, () => {}).finally(done);
      });

    // Birleşik kare (n-1): net açılış görselinin kendisi (videonun son karesi); geçişte fark görünmez
    const usePoster = () => { frames[n - 1] = poster; drawn = -1; };

    // Kalanlar sayfa yüklendikten sonra (tarayıcı boşta, en geç 1,5 sn) ya da ilk kaydırma/dokunma
    // anında başlar, aynı anda en fazla 4 istek: açılıştaki font, JS ve fotoğrafla yarışmasın (K-20)
    let started = false;
    const INTENTS = ["scroll", "wheel", "touchstart", "pointerdown", "keydown"] as const;
    let idleId = 0;
    const stopWaiting = () => {
      INTENTS.forEach((t) => window.removeEventListener(t, startLoading));
      window.removeEventListener("load", whenIdle);
      if (idleId && "cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
    };
    function whenIdle() {
      if ("requestIdleCallback" in window) idleId = window.requestIdleCallback(startLoading, { timeout: 1500 });
      else setTimeout(startLoading, 300);
    }
    const waitThenLoad = () => {
      INTENTS.forEach((t) => window.addEventListener(t, startLoading, { passive: true }));
      if (document.readyState === "complete") whenIdle();
      else window.addEventListener("load", whenIdle, { once: true });
    };
    function startLoading() {
      stopWaiting();
      if (started) return;
      started = true;
      // Mobilde veri tasarrufu açıksa yalnızca her 2. kare
      const queue = loadOrder(n, isMobile && saveData() ? 2 : 1);
      const worker = async () => {
        while (queue.length) {
          const i = queue.shift()!;
          if (!frames[i]) await load(i);
        }
      };
      for (let w = 0; w < 4; w++) worker();
    }
    // Görsel canvas'a verilmeden çözülür: yoksa canvas ilk görünür olduğunda (ilk kaydırma)
    // 1920 px'lik görsel ana iş parçacığında çözülüyor, tek kare 35–50 ms sürüyordu (K-33)
    const onPoster = () => {
      poster.decode().catch(() => {}).finally(() => { usePoster(); waitThenLoad(); });
    };
    if (poster.complete && poster.naturalWidth) onPoster();
    else {
      poster.addEventListener("load", onPoster, { once: true });
      poster.addEventListener("error", () => { load(n - 1); waitThenLoad(); }, { once: true });
    }

    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    seen.observe(el);

    const onResize = () => { sizeDirty = true; drawn = -1; };
    window.addEventListener("resize", onResize);

    let last = "";
    let step = 0;
    const unsub = subscribe(() => {
      if (!visible) return;
      const vh = window.innerHeight;
      const scrolled = -el.getBoundingClientRect().top;
      const range = Math.max(1, el.offsetHeight - vh);
      if (sizeDirty) resize();
      // Son vh: Hizmetler kartı sahnenin üstüne biner (örtülme)
      const coverStart = Math.max(1, range - vh);
      const a = clamp(scrolled / coverStart);
      const cover = coverProgress(el, vh);

      const target = (1 - clamp((a - FADE_IN) / (SPLIT_END - FADE_IN))) * (n - 1);
      current += (target - current) * 0.35;
      if (Math.abs(target - current) < 0.02) current = target;
      // Mobil kadraj kare indeksini değil yumuşatılmış ilerlemeyi izler: ölçek sıçramaz
      draw(Math.round(current), zoomed ? 1 - current / (n - 1) : 0);

      // Metin aşaması: yalnızca değişince DOM'a yazılır; geçiş CSS'te (söner / aşağıdan gelir)
      const nextStep = Math.min(STEPS - 1, Math.floor(a * STEPS));
      if (nextStep !== step) {
        step = nextStep;
        steps.forEach((node, i) => { node.dataset.active = String(i === step); });
      }

      // Metin, kartın üst kenarı ona değmeden tamamen söner: kart ekrana girdiği anda başlar,
      // üst kenar metnin alt kenarına geldiğinde 0 olur. Hiçbir karede kart metni kesmez.
      const cardTop = vh - cover * vh;
      const text = cover ? clamp((cardTop - copyBottom) / Math.max(1, vh - copyBottom)) : 1;

      const fade = smooth(a / FADE_IN);
      const key = `${drawn >= 0}|${fade}|${cover}|${text}`;
      if (key === last) return;
      last = key;
      canvas.style.opacity = drawn < 0 ? "0" : String(fade);
      // Kart binerken sahne %96'ya küçülür ve %40'a kadar kararır (lib/cover.ts)
      recede(scene, cover);
      copy.style.opacity = text < 1 ? String(text) : "";
    });

    return () => {
      unsub();
      stopWaiting();
      seen.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section ref={section} className={s.section} aria-labelledby="hero-title">
      <div ref={sceneRef} className={s.scene} style={zoomVars}>
        <picture>
          <source media={mobileQuery} srcSet={camera.still.mobile} width={camera.still.mobileWidth} height={camera.still.mobileHeight} />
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
        <div className={s.melt} aria-hidden="true" />

        <div ref={copyRef} className={s.copy}>
          {camera.steps.map((st, i) => (
            <div key={st.title} className={s.step} data-active={i === 0}>
              {i === 0 ? (
                <h1 id="hero-title" className={s.title}>{st.title}</h1>
              ) : (
                <p className={s.title}>{st.title}</p>
              )}
              <div className={s.side}>
                <p className={s.lede}>{st.text}</p>
                {/* Son aşama teklif çağrısıyla biter (K-37); etkin olmayan aşama görünmez, tıklanmaz */}
                {"cta" in st && (
                  <a className={s.cta} href={whatsappLink(quote.message)} target="_blank" rel="noopener" aria-label={quote.aria}>
                    <span className="swap"><span>{quote.label}</span></span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
