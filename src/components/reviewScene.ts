/*
 * Yorum sahnesi (K-18). İlk denemedeki kendi yorum sahnemizden uyarlandı; yalnızca Testimonials.tsx
 * bölüm görünüme yaklaşınca dinamik import eder, three.js ana pakete girmez.
 * Kartlar ortadaki sırada, desenli karolar üst ve alt sıralarda, hepsi yavaşça dönen bir halkada;
 * düzlemler birbirinin içinden geçmez. Kaydırınca kartlar ortaya akıp tek destede birleşir,
 * karolar küçülüp kaybolur. Dokular canvas'ta çizilir (Archivo + Manrope, fontlar yüklendikten sonra).
 * Çizim tek döngüden (lib/ticker.ts) beslenir; sahne görünmüyorken abonelik kalkar, birleşme bitip
 * her şey durduğunda kare çizilmez. DPR: masaüstünde en fazla 2, dar ekranda 1,5.
 */
import * as THREE from "three";
import { clamp, lerp, smooth, subscribe } from "@/lib/ticker";
import { EYE } from "./Logo";

export type Review = { quote: string; name: string; role: string };

type Options = {
  /** Dar ekranda (< 860 px) sahnedeki kart sayısı */
  mobileCards: number;
  /** Kartın zemin rengi: sis buna erir */
  fog: string;
  /** Birleşme ilerlemesi (0–1, yumuşatılmış) */
  onProgress: (p: number) => void;
};

const MOBILE_W = 860;
const TILE_KINDS = ["eye", "checker", "dots", "stripes", "rings", "eyeOrange", "waves", "half", "plus"] as const;
type TileKind = (typeof TILE_KINDS)[number];

/** Kart dokusu (px) ve dünyadaki boyu */
const CW = 720;
const CH = 960;
const CARD_W = 2.1;
const TILE_W = 1.15;

function palette() {
  const css = getComputedStyle(document.documentElement);
  const v = (n: string, f: string) => css.getPropertyValue(n).trim() || f;
  return {
    orange: v("--orange", "#ee7432"),
    burnt: v("--orange-burnt", "#c4521a"),
    forest: v("--forest", "#2f4a3d"),
    ink: v("--ink", "#0c0c0c"),
    white: "#ffffff",
  };
}
type Palette = ReturnType<typeof palette>;

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

function wrap(g: CanvasRenderingContext2D, text: string, maxW: number) {
  const lines: string[] = [];
  let line = "";
  for (const w of text.split(" ")) {
    const t = line ? `${line} ${w}` : w;
    if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

/** Yazı tipi: Archivo dar (font-stretch) — hem kısa yazımla hem fontStretch özelliğiyle */
function display(g: CanvasRenderingContext2D, weight: number, px: number) {
  g.font = `${weight} condensed ${px}px "Archivo Variable", "Helvetica Neue", Arial, sans-serif`;
  if ("fontStretch" in g) (g as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = "condensed";
}
function body(g: CanvasRenderingContext2D, weight: number, px: number) {
  if ("fontStretch" in g) (g as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = "normal";
  g.font = `${weight} ${px}px "Manrope Variable", "Helvetica Neue", Arial, sans-serif`;
}

/** Beyaz kart: büyük tırnak, yorum, ince çizgi, baş harfler, ad, unvan */
function cardTexture(t: Review, c: Palette) {
  const cv = document.createElement("canvas");
  cv.width = CW; cv.height = CH;
  const g = cv.getContext("2d")!;
  const pad = 56;
  roundRect(g, 0, 0, CW, CH, 40);
  g.fillStyle = c.white; g.fill();

  g.fillStyle = c.burnt;
  display(g, 800, 190);
  g.textBaseline = "alphabetic";
  g.fillText("“", pad - 6, 196);

  // Yorum: uzunsa yazı biraz küçülür, hiçbir satır kesilmez
  g.fillStyle = c.ink;
  let size = 54;
  let lines: string[] = [];
  for (; size >= 34; size -= 2) {
    body(g, 600, size);
    lines = wrap(g, t.quote, CW - pad * 2);
    if (lines.length * size * 1.3 <= CH - 250 - 200) break;
  }
  lines.forEach((l, i) => g.fillText(l, pad, 250 + size * 0.2 + i * size * 1.3));

  // Alt: kişi
  const base = CH - 150;
  g.fillStyle = "rgba(12, 12, 12, 0.12)";
  g.fillRect(pad, base - 32, CW - pad * 2, 2);
  g.beginPath(); g.arc(pad + 38, base + 46, 38, 0, Math.PI * 2);
  g.fillStyle = c.forest; g.fill();
  const initials = t.name.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("");
  g.fillStyle = c.white; body(g, 700, 26);
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(initials.toLocaleUpperCase("tr-TR"), pad + 38, base + 47);
  g.textAlign = "left"; g.textBaseline = "alphabetic";

  const x = pad + 96;
  const maxW = CW - x - pad;
  g.fillStyle = c.ink; display(g, 700, 44);
  g.fillText(t.name, x, base + 38, maxW);
  g.fillStyle = "#55524e";
  let rs = 25;
  for (; rs > 18; rs--) { body(g, 500, rs); if (g.measureText(t.role).width <= maxW) break; }
  g.fillText(t.role, x, base + 78, maxW);
  return cv;
}

function tileTexture(kind: TileKind, c: Palette) {
  const S = 256;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const g = cv.getContext("2d")!;
  roundRect(g, 0, 0, S, S, 28);
  g.save(); g.clip();
  const fill = (col: string) => { g.fillStyle = col; g.fillRect(0, 0, S, S); };
  const eye = (bg: string, fg: string) => {
    fill(bg);
    g.save();
    g.translate(28, 75); g.scale(1.67, 1.67);
    g.fillStyle = fg; g.fill(new Path2D(EYE.outer));
    g.fillStyle = bg; g.beginPath(); g.arc(60, 32, 22, 0, Math.PI * 2); g.fill();
    g.fillStyle = fg; g.fill(new Path2D(EYE.star));
    g.restore();
  };
  switch (kind) {
    case "eye": eye(c.white, c.orange); break;
    case "eyeOrange": eye(c.orange, c.white); break;
    case "checker":
      fill(c.forest); g.fillStyle = c.orange;
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2) g.fillRect(x * 64, y * 64, 64, 64);
      break;
    case "dots":
      fill(c.orange); g.fillStyle = c.white;
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { g.beginPath(); g.arc(26 + x * 51, 26 + y * 51, 11, 0, Math.PI * 2); g.fill(); }
      break;
    case "stripes":
      fill(c.white); g.strokeStyle = c.forest; g.lineWidth = 20;
      for (let i = -S; i < S * 2; i += 52) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + S, S); g.stroke(); }
      break;
    case "rings":
      fill(c.forest); g.strokeStyle = c.orange; g.lineWidth = 14;
      for (let r = 26; r < 190; r += 32) { g.beginPath(); g.arc(128, 128, r, 0, Math.PI * 2); g.stroke(); }
      break;
    case "waves":
      fill(c.white); g.strokeStyle = c.orange; g.lineWidth = 13;
      for (let y = 22; y < S + 22; y += 42) {
        g.beginPath();
        for (let x = 0; x <= S; x += 8) g.lineTo(x, y + Math.sin(x / 20) * 10);
        g.stroke();
      }
      break;
    case "half":
      fill(c.orange); g.fillStyle = c.forest;
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(32 + x * 64, 64 + y * 64, 30, Math.PI, 0); g.fill(); }
      break;
    case "plus":
      fill(c.forest); g.fillStyle = c.white;
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
        const cx = 32 + x * 64, cy = 32 + y * 64;
        g.fillRect(cx - 14, cy - 4, 28, 8); g.fillRect(cx - 4, cy - 14, 8, 28);
      }
      break;
  }
  g.restore();
  return cv;
}

/** Sabit tohumlu sözde rastgele (her açılışta aynı dizilim) */
const rnd = (i: number) => ((Math.sin(i * 91.345 + 7.1) * 43758.5453) % 1 + 1) % 1;

export function initReviewScene(canvas: HTMLCanvasElement, section: HTMLElement, all: Review[], opts: Options) {
  // WebGL yoksa burada hata fırlar; çağıran ızgaraya döner
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const mobile = window.innerWidth < MOBILE_W;
  const items = mobile ? all.slice(0, opts.mobileCards) : all;
  const tileCount = mobile ? 8 : 16;
  const c = palette();

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(new THREE.Color(opts.fog), 17, 30);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  type Node = { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; card: boolean; k: number; th: number; y: number; rz: number; delay: number };
  const nodes: Node[] = [];
  const texture = (cv: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = aniso;
    return t;
  };
  const cardGeo = new THREE.PlaneGeometry(CARD_W, (CARD_W * CH) / CW);
  const tileGeo = new THREE.PlaneGeometry(TILE_W, TILE_W);

  // Kartlar ortadaki sırada eşit aralıkla, karolar üst ve alt sıralarda (yarım adım kaydırılmış)
  const n = items.length;
  const specs: { card: boolean; k: number; kind?: TileKind; th: number; y: number }[] = [];
  items.forEach((_, k) => specs.push({ card: true, k, th: (k / n) * Math.PI * 2, y: 0 }));
  const perRow = tileCount / 2;
  for (let i = 0; i < tileCount; i++) {
    const row = i % 2, j = Math.floor(i / 2);
    specs.push({
      card: false, k: -1, kind: TILE_KINDS[i % TILE_KINDS.length],
      th: ((j + (row ? 0.5 : 0)) / perRow) * Math.PI * 2 + 0.2,
      y: row ? -2.55 : 2.55,
    });
  }
  specs.forEach((o, i) => {
    const map = texture(o.card ? cardTexture(items[o.k], c) : tileTexture(o.kind!, c));
    const mat = new THREE.MeshBasicMaterial({
      map, transparent: true, alphaTest: 0.02, fog: true,
      side: o.card ? THREE.FrontSide : THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(o.card ? cardGeo : tileGeo, mat);
    scene.add(mesh);
    nodes.push({
      mesh, mat, card: o.card, k: o.k, th: o.th,
      y: o.y + (rnd(i + 20) - 0.5) * (o.card ? 0.5 : 0.4),
      rz: (rnd(i + 50) - 0.5) * 0.22,
      delay: rnd(i + 80) * 0.16,
    });
  });

  let W = 0, H = 0;
  let cur = -1, lastT = 0, dirty = true;
  const resize = () => {
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, W < MOBILE_W ? 1.5 : 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.fov = camera.aspect < 0.8 ? 52 : 34;
    camera.updateProjectionMatrix();
    dirty = true;
  };

  // Fare: yalnızca ince işaretçide, sahneyi hafifçe çevirir
  let mx = 0, my = 0, pmx = 0, pmy = 0;
  const fine = window.matchMedia("(pointer: fine)").matches;
  const onPointer = (e: PointerEvent) => { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5; };
  if (fine) window.addEventListener("pointermove", onPointer, { passive: true });

  const MERGED = 0.16 + 0.16 + 0.45; // en geç kartın birleşme sonu

  function frame(now: number) {
    const dt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 0;
    lastT = now;
    const r = section.getBoundingClientRect();
    const target = clamp(-r.top / Math.max(1, section.offsetHeight - window.innerHeight));
    const before = cur;
    cur = cur < 0 ? target : cur + (target - cur) * (1 - Math.exp(-dt * 6));
    if (Math.abs(target - cur) < 1e-4) cur = target;
    pmx += (mx - pmx) * (1 - Math.exp(-dt * 3));
    pmy += (my - pmy) * (1 - Math.exp(-dt * 3));
    if (Math.abs(mx - pmx) < 1e-4) pmx = mx;
    if (Math.abs(my - pmy) < 1e-4) pmy = my;

    // Birleşme tamam ve hiçbir şey kıpırdamıyorsa çizme (halka dönüşü yalnızca birleşmeden önce görünür)
    const still = cur === before && pmx === mx && pmy === my;
    if (still && cur >= MERGED && !dirty) return;
    dirty = false;
    opts.onProgress(cur);

    const narrow = W < MOBILE_W;
    const R = narrow ? 2.8 : 6.6;
    const phi = now / 1000 * 0.1 + cur * 1.6 + pmx * 0.4;

    camera.position.set(pmx * 0.8, -pmy * 0.6 + 0.2, narrow ? 15 : 17);
    // Başlangıçta halka biraz yukarıda (başlık altta), destede ortada
    camera.lookAt(0, lerp(narrow ? -1.1 : -0.7, narrow ? -0.35 : 0, smooth((cur - 0.15) / 0.5)), 0);

    const deckScale = narrow ? 1.3 : 1.25;
    for (const nd of nodes) {
      const m = smooth((cur - 0.16 - nd.delay) / 0.45);
      let a = nd.th + phi;
      a = Math.atan2(Math.sin(a), Math.cos(a)); // -π..π: birleşirken fazladan tur atmasın
      const rx = Math.sin(a) * R, rz = Math.cos(a) * R;
      const fx = nd.card ? (nd.k - (n - 1) / 2) * 0.04 : 0;
      const fy = nd.card ? -(n - 1 - nd.k) * 0.03 : 0;
      const fz = nd.card ? 6.2 + nd.k * 0.18 : 3;
      nd.mesh.position.set(lerp(rx, fx, m), lerp(nd.y, fy, m), lerp(rz, fz, m));
      nd.mesh.rotation.set(0, lerp(a, 0, m), lerp(0, nd.card && nd.k !== n - 1 ? nd.rz : 0, m));
      nd.mesh.scale.setScalar(nd.card ? lerp(1, deckScale, m) : lerp(1, 0.3, m));
      nd.mat.opacity = nd.card ? 1 : 1 - smooth(m * 1.3);
      nd.mesh.visible = nd.mat.opacity > 0.01;
      nd.mesh.renderOrder = (nd.card ? 0 : -1000) + Math.round(nd.mesh.position.z * 10);
    }
    renderer.render(scene, camera);
  }

  // Görünürken döngüye abone ol, görünmezken çık
  let unsub: (() => void) | null = null;
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !unsub) { resize(); lastT = 0; dirty = true; unsub = subscribe(frame); }
    else if (!e.isIntersecting && unsub) { unsub(); unsub = null; }
  });
  io.observe(section);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  return () => {
    unsub?.();
    io.disconnect();
    ro.disconnect();
    window.removeEventListener("pointermove", onPointer);
    nodes.forEach((nd) => { nd.mat.map?.dispose(); nd.mat.dispose(); });
    cardGeo.dispose();
    tileGeo.dispose();
    renderer.dispose();
  };
}
