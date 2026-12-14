/*
 * Yorum sahnesi (K-18, halka K-21). Yalnızca Testimonials.tsx bölüm görünüme yaklaşınca dinamik
 * import eder, three.js ana pakete girmez. Ölçüler: docs/14_YorumlarReferans.md.
 *
 * Eğik, yavaşça dönen bir silindir: ortadaki bantta 7 yorum kartı, üstünde ve altında desenli karolar
 * (yarım adımda, hafif rastgele kayma ve eğimle). Kartlar ve karolar silindirin yüzeyine göre bükülü.
 * Silindir sağa doğru hafifçe aşağı eğik, üst kenarı geride; fare (yalnızca ince işaretçi) onu imlece
 * doğru biraz daha eğer.
 *
 * Kaydırma: yapışık alanın ilerlemesi p (0 … 1, clamp edilmiş; K-21 düzeltmesi):
 *  - 0 … 0,5: halka dönerek yorumları sırayla öne getirir (boşta da yavaşça döner).
 *  - 0,5 … 0,58: sakinleşme; boşta dönüş ve fare eğimi yumuşakça sıfıra iner, kartlar henüz kıpırdamaz.
 *  - 0,58 … 0,88: birleşme; başlık söner ve yukarı kayar, halka yükselir ve daralır, kartlar önce yelpaze
 *    sonra tek deste olur, karolar dışarı dağılıp kaybolur.
 *  - 0,88 … 1: deste oturmuş, sabit (yapışma sürer). Geri kaydırınca hepsi ters oynar.
 * Kaydırma konumuna anında bağlıdır (gecikme yok); yalnızca fare eğimi yumuşatılır.
 *
 * Performans: dokular canvas'ta bir kez çizilir; kurulum ana iş parçacığını kilitlememek için boşta
 * parça parça yapılır, shader'lar derlenir ve dokular bölüm görünmeden GPU'ya yüklenir (ilk görünüşte
 * takılma olmasın). Çizim tek döngüden (lib/ticker.ts); kaydırma konumu Lenis'in yazdığı scrollY'den,
 * bölümün yeri yalnızca boyut değişince ölçülür (kare başına yerleşim okuması yok). Sahne görünmüyorken
 * abonelik kalkar; görünen durum değişmiyorsa (deste oturmuş, fare etkisiz) kare çizilmez.
 * DPR: masaüstünde en fazla 2, dar ekranda 1,5; DPR 2'de MSAA kapalı (piksel zaten yoğun).
 */
import * as THREE from "three";
import { clamp, lerp, smooth, subscribe } from "@/lib/ticker";
import { EYE } from "./Logo";

export type Review = { quote: string; name: string; role: string };

type Options = {
  /** Kartın zemin rengi: arkadaki yüzler buna erir */
  fog: string;
  /** Sönüp yukarı kayan başlık */
  title: HTMLElement | null;
};

const MOBILE_W = 860;
const TILE_KINDS = ["eye", "checker", "dots", "stripes", "rings", "eyeOrange", "waves", "half", "plus"] as const;
type TileKind = (typeof TILE_KINDS)[number];

/** Kart dokusu (px): oran 0,69 (Grail'deki kartlar gibi uzun) */
const CW = 720;
const CH = 1040;

/** Dünya ölçüleri: kart 1 birim genişlikte */
const CARD_W = 1;
const CARD_H = (CARD_W * CH) / CW;
const TILE_W = 0.62;
const TILE_H = 0.8;
/** Silindirin yarıçapı (kart genişliği cinsinden): masaüstünde halka ekranın ~%66'sı (Grail ölçüsü) */
const RADIUS = 2.6;
/** Karo sıralarının bant ortasından uzaklığı */
const ROW_Y = 0.84;
/** Eğim: sağ taraf aşağıda (z), üst kenar geride (x) */
const TILT_X = 0.16;
const TILT_Z = -0.13;
/** Fare eğimi (imleç ekranın kenarındayken) */
const MOUSE_X = 0.22;
const MOUSE_Z = 0.2;
/** Boşta dönüş: bir tur 36 sn (Grail ~27 sn; yorumları okumak için biraz yavaş) */
const IDLE = (Math.PI * 2) / 36;
/** Kaydırma zaman çizelgesi (yapışık alanın ilerlemesi p, 0 … 1) */
const SPIN_END = 0.5;
const CALM_END = 0.58;
const MERGE_END = 0.88;
/** Destede arkadaki kartların yukarı kayması ve geriliği (tek deste, kenarlar hafifçe görünür) */
const DECK_STEP_Y = 0.016;
const DECK_STEP_Z = 0.04;

/** Ana iş parçacığına nefes aldır: boşta (en geç 120 ms) ya da bir sonraki görev */
const breathe = () =>
  new Promise<void>((r) => {
    if ("requestIdleCallback" in window) requestIdleCallback(() => r(), { timeout: 120 });
    else setTimeout(r, 0);
  });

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
  // Karo dikdörtgen (TILE_W × TILE_H); desenler yüksekliği doldurana kadar sürer
  const S = 256;
  const SH = Math.round((S * TILE_H) / TILE_W);
  const cv = document.createElement("canvas");
  cv.width = S; cv.height = SH;
  const g = cv.getContext("2d")!;
  roundRect(g, 0, 0, S, SH, 28);
  g.save(); g.clip();
  const fill = (col: string) => { g.fillStyle = col; g.fillRect(0, 0, S, SH); };
  const eye = (bg: string, fg: string) => {
    fill(bg);
    g.save();
    g.translate(28, 75 + (SH - S) / 2); g.scale(1.67, 1.67);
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
      for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2) g.fillRect(x * 64, y * 64, 64, 64);
      break;
    case "dots":
      fill(c.orange); g.fillStyle = c.white;
      for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) { g.beginPath(); g.arc(26 + x * 51, 26 + y * 51, 11, 0, Math.PI * 2); g.fill(); }
      break;
    case "stripes":
      fill(c.white); g.strokeStyle = c.forest; g.lineWidth = 20;
      for (let i = -SH; i < S * 2; i += 52) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + SH, SH); g.stroke(); }
      break;
    case "rings":
      fill(c.forest); g.strokeStyle = c.orange; g.lineWidth = 14;
      for (let r = 26; r < 230; r += 32) { g.beginPath(); g.arc(128, SH / 2, r, 0, Math.PI * 2); g.stroke(); }
      break;
    case "waves":
      fill(c.white); g.strokeStyle = c.orange; g.lineWidth = 13;
      for (let y = 22; y < SH + 22; y += 42) {
        g.beginPath();
        for (let x = 0; x <= S; x += 8) g.lineTo(x, y + Math.sin(x / 20) * 10);
        g.stroke();
      }
      break;
    case "half":
      fill(c.orange); g.fillStyle = c.forest;
      for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(32 + x * 64, 64 + y * 64, 30, Math.PI, 0); g.fill(); }
      break;
    case "plus":
      fill(c.forest); g.fillStyle = c.white;
      for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) {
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

/** Kartın arka yüzü: halkanın arka yarısında görünür (yazı aynalanmasın diye ayrı doku) */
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

/**
 * Silindire göre bükülebilen düzlem: biçim hedefi (morph target) bükülü hal. Etki 1: silindirin
 * yüzeyinde, 0: düz (destede). flip: arkası dönük yüz (π döndürülmüş) için bükülme yönü ters.
 */
function bentPlane(w: number, h: number, flip = false) {
  const geo = new THREE.PlaneGeometry(w, h, 20, 1);
  const p = geo.attributes.position;
  const bent = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), th = x / RADIUS;
    bent[i * 3] = Math.sin(th) * RADIUS;
    bent[i * 3 + 1] = p.getY(i);
    bent[i * 3 + 2] = (Math.cos(th) * RADIUS - RADIUS) * (flip ? -1 : 1);
  }
  geo.morphAttributes.position = [new THREE.Float32BufferAttribute(bent, 3)];
  return geo;
}

export async function initReviewScene(canvas: HTMLCanvasElement, section: HTMLElement, items: Review[], opts: Options) {
  // WebGL yoksa burada hata fırlar; çağıran ızgaraya döner. DPR 2'de MSAA'nın maliyeti fazla, katkısı az.
  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: (window.devicePixelRatio || 1) < 2, alpha: true, powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const c = palette();
  const n = items.length;
  const step = (Math.PI * 2) / n;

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
    // Derinlik testi yok: üst üste binen düzlemler birbirinin içinden geçmesin diye arkadan öne
    // sırayla boyanır (renderOrder, frame içinde)
    new THREE.MeshBasicMaterial({ map: texture(cv), transparent: true, alphaTest: 0.02, fog: true, side, depthTest: false, depthWrite: false });

  const cardGeo = bentPlane(CARD_W, CARD_H);
  const backGeo = bentPlane(CARD_W, CARD_H, true);
  const tileGeo = bentPlane(TILE_W, TILE_H);
  const backMat = material(backTexture(c), THREE.FrontSide);

  type Node = {
    obj: THREE.Object3D; meshes: THREE.Mesh[]; mats: THREE.MeshBasicMaterial[]; card: boolean;
    /** Halkadaki açı, bant ortasından yükseklik, kendi eğimi */
    a: number; y: number; rz: number; ry: number;
    /** Destedeki sıra (0: en üstte) */
    rank: number;
  };
  const nodes: Node[] = [];
  let disposed = false;
  const textures: THREE.Texture[] = [backMat.map!];
  await breathe();
  for (let k = 0; k < items.length; k++) {
    if (disposed) break;
    const it = items[k];
    const front = material(cardTexture(it, c), THREE.FrontSide);
    textures.push(front.map!);
    const bm = backMat.clone();
    const g = new THREE.Group();
    const f = new THREE.Mesh(cardGeo, front);
    const b = new THREE.Mesh(backGeo, bm);
    b.rotation.y = Math.PI;
    g.add(f, b);
    scene.add(g);
    nodes.push({
      obj: g, meshes: [f, b], mats: [front, bm], card: true,
      a: k * step, y: (rnd(k + 20) - 0.5) * 0.12, rz: (rnd(k + 30) - 0.5) * 0.06, ry: 0, rank: k,
    });
    await breathe(); // her kart dokusu ayrı görevde
  }
  // Karolar: üst ve alt sırada ve bantta, kartların arasında (yarım adım), hafif kaymayla
  for (let k = 0; k < n * 3; k++) {
    const row = [1, -1, 0][k % 3];
    const slot = Math.floor(k / 3);
    if (k % 6 === 5) await breathe();
    const m = material(tileTexture(TILE_KINDS[k % TILE_KINDS.length], c), THREE.DoubleSide);
    textures.push(m.map!);
    const mesh = new THREE.Mesh(tileGeo, m);
    scene.add(mesh);
    nodes.push({
      obj: mesh, meshes: [mesh], mats: [m], card: false,
      a: (slot + 0.5 + (rnd(k + 70) - 0.5) * 0.45 + (row < 0 ? 0.18 : row > 0 ? -0.12 : 0.02)) * step,
      y: row ? row * (ROW_Y + (rnd(k + 90) - 0.5) * 0.24) : (rnd(k + 90) - 0.5) * 0.5,
      rz: (rnd(k + 50) - 0.5) * 0.3, ry: (rnd(k + 60) - 0.5) * 0.3, rank: 0,
    });
  }
  const cards = nodes.filter((nd) => nd.card);
  /** Deste sırası için yeniden kullanılan dizi (kare başına ayırma yok) */
  const facing = new Float32Array(cards.length);
  const order = cards.map((_, i) => i);

  let W = 0, H = 0;
  let lastT = 0, idle = 0, dirty = true, lastKey = "";
  /** Bölümün sayfadaki yeri ve yapışık alanın uzunluğu: yalnızca boyut değişince ölçülür */
  let secTop = 0, secSpan = 1;
  const measure = () => {
    secTop = section.getBoundingClientRect().top + window.scrollY;
    // Son 100svh örtülme payı (K-23: Referanslar biner); yapışık alan ondan önce biter
    secSpan = Math.max(1, section.offsetHeight - 2 * window.innerHeight);
    dirty = true;
  };
  const resize = () => {
    measure();
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, W < MOBILE_W ? 1.5 : 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    dirty = true;
  };

  // Fare: yalnızca ince işaretçide, halkayı imlece doğru eğer
  let mx = 0, my = 0, pmx = 0, pmy = 0;
  const fine = window.matchMedia("(pointer: fine)").matches;
  const onPointer = (e: PointerEvent) => { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5; };
  if (fine) window.addEventListener("pointermove", onPointer, { passive: true });

  // Kare başına yeniden kullanılan nesneler
  const tilt = new THREE.Quaternion();
  const tiltE = new THREE.Euler();
  const local = new THREE.Quaternion();
  const localE = new THREE.Euler();
  const deckQ = new THREE.Quaternion();
  const deckE = new THREE.Euler();
  const pos = new THREE.Vector3();
  const deckP = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const center = new THREE.Vector3();
  let titleKey = "";

  function frame(now: number) {
    const dt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 0;
    lastT = now;
    const vh = window.innerHeight;
    // Lenis bu karede scrollY'yi zaten yazdı; okumak yerleşim hesabı tetiklemez
    const p = clamp((window.scrollY - secTop) / secSpan);
    const spin = smooth(p / SPIN_END) * (Math.PI * 2) * ((n - 1) / n);
    // Sakinleşme: boşta dönüş ve fare eğimi birleşmeden önce sıfıra iner
    const calm = smooth((p - SPIN_END) / (CALM_END - SPIN_END));
    const b = clamp((p - CALM_END) / (MERGE_END - CALM_END));
    // Birleşmenin içinde: başlık ilk %35'te söner, halka %45'e kadar yükselir, toplanma %20–75,
    // destenin sıkışması %55–100 (b = 1'de her şey yerinde; sonrası sabit)
    const rise = smooth(b / 0.45);
    const m = smooth((b - 0.2) / 0.55);
    const tight = smooth((b - 0.55) / 0.45);

    // Başlık: söner ve kaydırmadan biraz hızlı yukarı kayar
    if (opts.title) {
      const op = 1 - smooth(b / 0.35);
      const y = -b * (MERGE_END - CALM_END) * secSpan * 0.55;
      const key = op >= 1 ? "" : `${op.toFixed(3)}|${y.toFixed(1)}`;
      if (key !== titleKey) {
        titleKey = key;
        opts.title.style.opacity = key ? op.toFixed(3) : "";
        opts.title.style.transform = key ? `translate3d(0, ${y.toFixed(1)}px, 0)` : "";
      }
    }

    const ease = 1 - Math.exp(-dt * 3);
    pmx += (mx - pmx) * ease;
    pmy += (my - pmy) * ease;
    if (Math.abs(mx - pmx) < 1e-4) pmx = mx;
    if (Math.abs(my - pmy) < 1e-4) pmy = my;
    idle += dt * IDLE * (1 - calm);

    // Görünen durum değişmediyse çizme: boşta dönüş durmuş, fare etkisiz ya da durgun, kaydırma aynı
    const live = 1 - calm;
    const key = live > 0
      ? `${idle.toFixed(5)}|${spin.toFixed(5)}|${calm.toFixed(4)}|${(pmx * live).toFixed(5)}|${(pmy * live).toFixed(5)}`
      : `${spin.toFixed(5)}|${b.toFixed(5)}`;
    if (key === lastKey && !dirty) return;
    lastKey = key;
    dirty = false;

    const narrow = W < MOBILE_W;
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    // Öndeki kart: masaüstünde ekran yüksekliğinin %37'si, dar ekranda genişliğin %56'sı
    const fitH = 0.37;
    const fitW = narrow ? 0.56 : 0.165;
    const d = Math.max(CARD_H / (fitH * 2 * tan), CARD_W / (fitW * 2 * tan * camera.aspect));
    const D = RADIUS + d;
    camera.position.set(0, 0, D);
    camera.lookAt(0, 0, 0);
    fog.near = d + 0.6;
    fog.far = D + RADIUS + 5;

    // Halkanın merkezi: başlığın altında (ekranın %56'sı / dar ekranda %53'ü), yükselirken ortaya
    const ringY = narrow ? 0.53 : 0.56;
    const screenY = lerp(ringY, ringY - 0.08, rise);
    center.set(0, -(screenY - 0.5) * 2 * D * tan, 0);
    const deckY = 0; // destenin merkezi ekranın ortasında

    tiltE.set(TILT_X + pmy * MOUSE_X * live, 0, TILT_Z - pmx * MOUSE_Z * live);
    tilt.setFromEuler(tiltE);
    const rot = -(idle + spin);

    // Destenin sırası toplanma başlamadan önce belirlenir (dönüş o sırada durmuş): öndeki kart en üstte
    if (m <= 0) {
      for (let i = 0; i < cards.length; i++) facing[i] = Math.cos(cards[i].a + rot);
      // Ekleme sıralaması: 7 eleman, ayırma yok
      for (let i = 1; i < order.length; i++) {
        const v = order[i];
        let j = i - 1;
        while (j >= 0 && facing[order[j]] < facing[v]) { order[j + 1] = order[j]; j--; }
        order[j + 1] = v;
      }
      for (let i = 0; i < order.length; i++) cards[order[i]].rank = i;
    }

    const r = RADIUS * (1 - 0.3 * m);
    const spread = 0.42 * (1 - tight);
    for (const nd of nodes) {
      const a = nd.a + rot;
      // Karolar silindirin biraz içinde: kartların arkasından geçer
      const rr = nd.card ? r : r * (0.94 + 0.96 * m);
      pos.set(Math.sin(a) * rr, nd.y * (nd.card ? 1 : 1 + 0.7 * m), Math.cos(a) * rr).applyQuaternion(tilt).add(center);
      localE.set(0, a + nd.ry, nd.rz);
      local.setFromEuler(localE).premultiply(tilt);
      let lum = 1;
      if (nd.card) {
        // Deste: önce yelpaze, sonra tek deste (yanlara kayma ve eğim sıfır); arkadakiler hafifçe yukarıda
        const j = nd.rank, side = j % 2 ? 1 : -1, off = Math.ceil(j / 2);
        deckP.set(side * off * spread, deckY + j * lerp(0.03, DECK_STEP_Y, tight), RADIUS - j * DECK_STEP_Z);
        deckE.set(0, -side * off * 0.05 * (1 - tight), side * off * 0.025 * (1 - tight));
        deckQ.setFromEuler(deckE);
        nd.obj.position.lerpVectors(pos, deckP, m);
        nd.obj.quaternion.slerpQuaternions(local, deckQ, m);
        nd.obj.scale.setScalar(1);
        for (const ms of nd.meshes) ms.morphTargetInfluences![0] = 1 - m;
        lum = 1 - j * 0.07 * m;
      } else {
        nd.obj.position.copy(pos);
        nd.obj.quaternion.copy(local);
        nd.obj.scale.setScalar(1 - 0.5 * m);
        nd.meshes[0].morphTargetInfluences![0] = 1;
      }
      // Arkaya dönük yüzler kararır
      normal.set(0, 0, 1).applyQuaternion(nd.obj.quaternion);
      const facing = nd.card ? Math.abs(normal.z) : (normal.z + 1) / 2;
      lum *= lerp(0.2, 1, Math.pow(nd.card ? (normal.z + 1) / 2 : facing, 1.6));
      if (normal.z < 0) lum = lerp(0.2, 0.08, -normal.z); // arkaya dönük yüz koyu
      const op = nd.card ? 1 : 1 - smooth(m * 1.6);
      for (const mt of nd.mats) { mt.color.setScalar(lum); mt.opacity = op; }
      nd.obj.visible = op > 0.01;
      // Saydam düzlemler arkadan öne çizilsin; kameraya dönük kartlar karoların hep üstünde (yorum okunsun)
      const order = Math.round(nd.obj.position.z * 100) + (nd.card && normal.z > 0.2 ? 1000 : 0);
      for (const ms of nd.meshes) ms.renderOrder = order;
    }
    renderer.render(scene, camera);
  }

  // Görünürken döngüye abone ol, görünmezken çık
  let unsub: (() => void) | null = null;
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !unsub) { resize(); lastT = 0; dirty = true; unsub = subscribe(frame); }
    else if (!e.isIntersecting && unsub) { unsub(); unsub = null; }
  });
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  // Üstteki içerik yükseklik değiştirirse (görsel, font) bölümün yeri yeniden ölçülür
  const bodyRo = new ResizeObserver(measure);
  bodyRo.observe(document.body);
  resize();

  // Isınma (bölüm görünmeden): shader'ları derle, dokuları birer birer GPU'ya yükle. Yoksa ilk görünüşte
  // ve ekrana yeni giren her karoda yükleme + mipmap tek karede yapılır (ölçüm: 120–200 ms takılma).
  const warm = async () => {
    renderer.compile(scene, camera);
    for (const t of textures) {
      await breathe();
      if (disposed) return;
      renderer.initTexture(t);
    }
  };

  const destroy = () => {
    disposed = true;
    unsub?.();
    bodyRo.disconnect();
    io.disconnect();
    ro.disconnect();
    window.removeEventListener("pointermove", onPointer);
    if (opts.title) { opts.title.style.opacity = ""; opts.title.style.transform = ""; }
    nodes.forEach((nd) => nd.mats.forEach((mt) => { if (mt.map !== backMat.map) mt.map?.dispose(); mt.dispose(); }));
    backMat.map?.dispose();
    backMat.dispose();
    cardGeo.dispose();
    backGeo.dispose();
    tileGeo.dispose();
    renderer.dispose();
  };
  io.observe(section);
  await breathe();
  await warm();
  return destroy;
}
