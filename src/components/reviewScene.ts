/*
 * Yorum sahnesi (K-18, sarmal K-19). Yalnızca Testimonials.tsx bölüm görünüme yaklaşınca dinamik
 * import eder, three.js ana pakete girmez.
 * Yorum kartları dikey eksen etrafında dönen bir sarmal merdivende: her kart bir öncekinden biraz
 * yukarıda ve döndürülmüş, komşusuyla hafifçe üst üste biner. Desenli karolar kartların arasında
 * (yarım adımda, kart bandının üstünde ve altında sırayla; dar ekranda yalnızca altında) ve sarmalın
 * iki ucunda aynı sarmalı izler.
 * Sarmalın konumu tek bir sayıdır: ilerleme (0 … kart sayısı − 1). Tam sayıda o kart tam karşıda,
 * kameraya en yakın; diğerleri uzaklaştıkça küçülür ve kararır. İlerleme yalnızca sayfa kaydırmasından
 * okunur (yatay geçiş de sayfayı kaydırır, Testimonials.tsx), böylece iki giriş hiç çakışmaz.
 * Dokular canvas'ta çizilir (Archivo + Manrope, fontlar yüklendikten sonra).
 * Çizim tek döngüden (lib/ticker.ts) beslenir; sahne görünmüyorken abonelik kalkar, hiçbir şey
 * kıpırdamıyorsa kare çizilmez. DPR: masaüstünde en fazla 2, dar ekranda 1,5.
 */
import * as THREE from "three";
import { clamp, lerp, smooth, subscribe } from "@/lib/ticker";
import { EYE } from "./Logo";

export type Review = { quote: string; name: string; role: string };

type Options = {
  /** Kartın zemin rengi: sis buna erir */
  fog: string;
  /** Bölümün kaydırma ilerlemesini (0–1) sarmal ilerlemesine (0 … n − 1) çevirir */
  toIndex: (p: number) => number;
  /** Öndeki kart değişince (kaydırma hedefine göre, yuvarlanmış) */
  onIndex: (i: number) => void;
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

/** Kartın arka yüzü: sarmalın arka yarısında görünür (yazı aynalanmasın diye ayrı doku) */
function backTexture(c: Palette) {
  const cv = document.createElement("canvas");
  cv.width = CW / 4; cv.height = CH / 4;
  const g = cv.getContext("2d")!;
  roundRect(g, 0, 0, cv.width, cv.height, 10);
  g.fillStyle = "#efe9e2"; g.fill();
  g.save();
  g.translate(cv.width / 2 - 30, cv.height / 2 - 17); g.scale(0.5, 0.5);
  g.fillStyle = c.burnt; g.fill(new Path2D(EYE.outer));
  g.fillStyle = "#efe9e2"; g.beginPath(); g.arc(60, 32, 22, 0, Math.PI * 2); g.fill();
  g.fillStyle = c.burnt; g.fill(new Path2D(EYE.star));
  g.restore();
  return cv;
}

/** Ortada yavaş, uçlara yakın hızlı: kaydırma her kartta hafifçe oturur, kesin durak yok */
const settle = (s: number) => {
  const k = Math.floor(s), f = s - k;
  return k + f - (Math.sin(f * Math.PI * 2) / (Math.PI * 2)) * 0.55;
};

export function initReviewScene(canvas: HTMLCanvasElement, section: HTMLElement, items: Review[], opts: Options) {
  // WebGL yoksa burada hata fırlar; çağıran ızgaraya döner
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const mobile = window.innerWidth < MOBILE_W;
  const c = palette();
  const n = items.length;

  const scene = new THREE.Scene();
  const fog = new THREE.Fog(new THREE.Color(opts.fog), 10, 24);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const texture = (cv: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = aniso;
    return t;
  };
  const material = (cv: HTMLCanvasElement, side: THREE.Side) =>
    // Derinlik testi yok: sarmalda üst üste binen düzlemler birbirinin içinden geçmesin diye
    // arkadan öne sırayla boyanır (renderOrder, frame içinde)
    new THREE.MeshBasicMaterial({ map: texture(cv), transparent: true, alphaTest: 0.02, fog: true, side, depthTest: false, depthWrite: false });

  const CARD_H = (CARD_W * CH) / CW;
  const cardGeo = new THREE.PlaneGeometry(CARD_W, CARD_H);
  const tileGeo = new THREE.PlaneGeometry(TILE_W, TILE_W);
  const backMat = material(backTexture(c), THREE.FrontSide);

  /*
   * Sarmal üzerindeki yerler (t: adım). Kart k → t = k. Karolar: kartların arasında t = k + ½,
   * bandın üstünde ve altında sırayla; uçlarda kart yerlerinde (sarmal kartlardan önce ve sonra sürer).
   */
  type Node = {
    obj: THREE.Object3D; mats: THREE.MeshBasicMaterial[]; card: boolean;
    t: number; band: number; rz: number;
  };
  const nodes: Node[] = [];
  items.forEach((it, k) => {
    const front = material(cardTexture(it, c), THREE.FrontSide);
    const bm = backMat.clone();
    const g = new THREE.Group();
    const f = new THREE.Mesh(cardGeo, front);
    const b = new THREE.Mesh(cardGeo, bm);
    b.rotation.y = Math.PI;
    g.add(f, b);
    scene.add(g);
    nodes.push({ obj: g, mats: [front, bm], card: true, t: k, band: 0, rz: 0 });
  });
  const tails = mobile ? 1 : 3;
  const tileSlots: { t: number; band: number }[] = [];
  // Dar ekranda başlık üstte: aradaki karolar yalnızca bandın altında
  for (let k = 0; k < n - 1; k++) tileSlots.push({ t: k + 0.5, band: mobile || k % 2 ? -1 : 1 });
  for (let j = 1; j <= tails; j++) {
    tileSlots.push({ t: -j, band: 0 });
    tileSlots.push({ t: n - 1 + j, band: 0 });
  }
  tileSlots.forEach((o, i) => {
    const m = material(tileTexture(TILE_KINDS[i % TILE_KINDS.length], c), THREE.DoubleSide);
    const mesh = new THREE.Mesh(tileGeo, m);
    scene.add(mesh);
    nodes.push({ obj: mesh, mats: [m], card: false, t: o.t, band: o.band, rz: (rnd(i + 50) - 0.5) * 0.3 });
  });

  let W = 0, H = 0;
  let cur = -1, lastT = 0, dirty = true, shownIndex = -1;
  const resize = () => {
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, W < MOBILE_W ? 1.5 : 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.fov = camera.aspect < 0.8 ? 40 : 34;
    camera.updateProjectionMatrix();
    dirty = true;
  };

  // Fare: yalnızca ince işaretçide, sahneyi hafifçe çevirir
  let mx = 0, my = 0, pmx = 0, pmy = 0;
  const fine = window.matchMedia("(pointer: fine)").matches;
  const onPointer = (e: PointerEvent) => { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5; };
  if (fine) window.addEventListener("pointermove", onPointer, { passive: true });

  function frame(now: number) {
    const dt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 0;
    lastT = now;
    const r = section.getBoundingClientRect();
    const target = opts.toIndex(clamp(-r.top / Math.max(1, section.offsetHeight - window.innerHeight)));
    const idx = Math.round(target);
    if (idx !== shownIndex) { shownIndex = idx; opts.onIndex(idx); }
    const before = cur;
    cur = cur < 0 ? target : cur + (target - cur) * (1 - Math.exp(-dt * 7));
    if (Math.abs(target - cur) < 1e-4) cur = target;
    pmx += (mx - pmx) * (1 - Math.exp(-dt * 3));
    pmy += (my - pmy) * (1 - Math.exp(-dt * 3));
    if (Math.abs(mx - pmx) < 1e-4) pmx = mx;
    if (Math.abs(my - pmy) < 1e-4) pmy = my;

    // Hiçbir şey kıpırdamıyorsa çizme
    if (cur === before && pmx === mx && pmy === my && !dirty) return;
    dirty = false;

    const narrow = W < MOBILE_W;
    const R = narrow ? 1.9 : 2.8;       // yarıçap
    const A = narrow ? 0.66 : 0.6;      // kart başına dönüş (radyan)
    const DY = narrow ? 0.62 : 0.66;    // kart başına yükselme
    const s = settle(cur);

    // Kamera: öndeki kart ekranın belli bir oranını kaplayacak uzaklıkta
    const tan = 2 * Math.tan((camera.fov * Math.PI) / 360);
    const fitH = narrow ? 0.44 : 0.56;
    const fitW = narrow ? 0.7 : 0.34;
    const d = Math.max(CARD_H / (fitH * tan), CARD_W / (fitW * tan * camera.aspect));
    // Masaüstünde sarmal biraz sağda (başlık sol altta), dar ekranda biraz aşağıda (başlık üstte)
    const ox = narrow ? 0 : -d * tan * camera.aspect * 0.09;
    const oy = narrow ? d * tan * 0.115 : -d * tan * 0.02;
    camera.position.set(ox + pmx * 0.6, oy - pmy * 0.4, R + d);
    camera.lookAt(ox, oy, 0);
    fog.near = d + 0.5;
    fog.far = d + 2 * R + 9;

    const bandY = CARD_H / 2 + TILE_W / 2 + 0.12;
    for (const nd of nodes) {
      const u = nd.t - s;                 // öndeki karttan uzaklık (adım)
      const a = u * A;
      const near = 1 - smooth(Math.abs(u));       // 1: tam önde
      // Öndeki kart sarmaldan biraz dışarı çıkar: komşularının önünde, tam karşıdan
      const rad = nd.card ? R + near * 0.55 : R - 0.1;
      const x = Math.sin(a) * rad, z = Math.cos(a) * rad;
      nd.obj.position.set(x, u * DY + nd.band * bandY, z);
      nd.obj.rotation.set(0, a, nd.rz);
      nd.obj.scale.setScalar(nd.card ? 1 + near * 0.05 : 1);
      // Arkaya gittikçe kararır; uçlar kaybolur
      const facing = (Math.cos(a) + 1) / 2;
      const lum = lerp(0.18, 1, Math.pow(facing, 1.8)) * (1 - Math.min(0.62, Math.abs(u) * 0.34));
      const op = 1 - smooth((Math.abs(u) - (narrow ? 3.2 : 4.5)) / 1.5);
      for (const m of nd.mats) { m.color.setScalar(nd.card && near > 0.98 ? 1 : lum); m.opacity = op; }
      nd.obj.visible = op > 0.01;
      // Saydam düzlemler arkadan öne çizilsin
      const order = Math.round(z * 100);
      if (nd.card) nd.obj.children.forEach((ch) => (ch.renderOrder = order));
      else nd.obj.renderOrder = order;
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
    nodes.forEach((nd) => nd.mats.forEach((m) => { if (m.map !== backMat.map) m.map?.dispose(); m.dispose(); }));
    backMat.map?.dispose();
    backMat.dispose();
    cardGeo.dispose();
    tileGeo.dispose();
    renderer.dispose();
  };
}
