"use client";
import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import { aboutPage } from "@/content/site";
import { useLineReveal, Words } from "@/lib/reveal";
import { clamp, prefersReducedMotion, subscribe } from "@/lib/ticker";
import s from "./AboutPage.module.css";

/*
 * Hakkımızda sayfası (/hakkimizda/, K-24). Kart animasyonu ve kartlı geçiş yok; yalnızca yazı hareketi.
 * Açık sayfa (K-25): zemin kırık beyaz; kaydırdıkça Misyon · Vizyon · Değerlerimiz'de açık adaçayına
 * geçer, footer gelmeden yeniden kırık beyaza döner (--page-bg, sert sınır yok). Sayfanın arkasında
 * sabit bir fotoğraf katmanı (K-26): açılışta ~%58 görünür, kaydırdıkça ~%13'e söner ve öyle kalır.
 * Fotoğraf iki aşamada gelir (K-27): önce küçük sürüm, sayfa yüklenince ekrana uygun net sürüm.
 * Sonra footer.
 *  - Açılış: dev başlık satır satır kendi maskesinden yükselir (120 ms arayla), son satır turuncu.
 *  - Manifesto: yapışık alan; kaydırdıkça kelimeler soluktan tam renge dolar (yalnızca opacity).
 *  - Biz kimiz: paragraflar ekrana girerken satır satır gelir.
 *  - Misyon · Vizyon · Değerlerimiz: aralarındaki ince çizgiler kaydırdıkça soldan sağa çizilir (scaleX).
 * Tek döngü (ticker.ts), yalnızca görünürken. Hareketi azalt: her şey doğrudan görünür, yapışma yok.
 */

// Zemin renkleri (globals.css'teki --offwhite ve --sage ile aynı)
const OFFWHITE = [246, 243, 238];
const SAGE = [233, 239, 232];
const smooth = (x: number) => x * x * (3 - 2 * x);

type Full = (typeof aboutPage.backdrop.full)["desktop"];

/** Ekranı kaplamak için gereken genişliğe (CSS px × DPR) yeten en küçük net sürüm; yoksa en büyüğü */
function pickFull({ aspect, files }: Full) {
  const need = Math.max(window.innerWidth, window.innerHeight * aspect) * Math.min(window.devicePixelRatio || 1, 3);
  return (files.find((f) => f.w >= need * 0.9) ?? files[files.length - 1]).src;
}

/** Sayfa yüklendikten ve tarayıcı boşa çıktıktan sonra çalıştırır */
function afterLoad(fn: () => void) {
  let idle = 0;
  let timer = 0;
  const run = () => {
    if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(fn, { timeout: 2000 });
    else timer = window.setTimeout(fn, 200);
  };
  if (document.readyState === "complete") run();
  else window.addEventListener("load", run, { once: true });
  return () => {
    window.removeEventListener("load", run);
    if (idle) window.cancelIdleCallback?.(idle);
    clearTimeout(timer);
  };
}

/** Kaydırmaya bağlı küçük iş: öğe görünürken ticker'a abone olur */
function useScrollWork(ref: React.RefObject<HTMLElement | null>, work: () => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let unsub: (() => void) | null = null;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !unsub) unsub = subscribe(work);
      else if (!e.isIntersecting && unsub) { work(); unsub(); unsub = null; }
    }, { rootMargin: "10% 0px" });
    io.observe(el);
    return () => { io.disconnect(); unsub?.(); };
    // work her çizimde yeni; öğe sabit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export default function AboutPage() {
  const { backdrop } = aboutPage;
  // Küçük açılış fotoğrafı <head> içinde önceden yüklenir; ekran boyutuna göre yalnızca biri iner
  preload(backdrop.preview.mobile, { as: "image", fetchPriority: "high", media: backdrop.mobileMedia });
  preload(backdrop.preview.desktop, { as: "image", fetchPriority: "high", media: `not all and ${backdrop.mobileMedia}` });
  const backdropRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const sloganRef = useRef<HTMLParagraphElement>(null);
  const maniRef = useRef<HTMLElement>(null);
  const maniTextRef = useRef<HTMLParagraphElement>(null);
  const whoRefs = [useRef<HTMLParagraphElement>(null), useRef<HTMLParagraphElement>(null)];
  const pillarsRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);

  useLineReveal([titleRef, sloganRef], "load");
  useLineReveal(whoRefs, "view");

  // Manifesto: kelime kelime dolma
  const maniState = useRef({ words: [] as HTMLElement[], last: "" });
  useEffect(() => {
    const p = maniTextRef.current;
    if (!p) return;
    maniState.current.words = Array.from(p.querySelectorAll<HTMLElement>(".w"));
    if (prefersReducedMotion()) p.dataset.fill = "off";
  }, []);
  useScrollWork(maniRef, () => {
    const sec = maniRef.current;
    const st = maniState.current;
    if (!sec || !st.words.length) return;
    const r = sec.getBoundingClientRect();
    const span = Math.max(1, sec.offsetHeight - window.innerHeight);
    // Yapışmanın %8'inden %82'sine kadar dolar; kalan payda tam okunur halde durur
    const p = clamp((-r.top / span - 0.08) / 0.74);
    const n = st.words.length;
    const lit = p * (n + 3);
    const key = lit.toFixed(2);
    if (key === st.last) return;
    st.last = key;
    for (let i = 0; i < n; i++) {
      const o = 0.16 + 0.84 * clamp((lit - i) / 3);
      st.words[i].style.opacity = o.toFixed(3);
    }
  });

  // Çizgiler: her biri ekranın altından %55 yukarı çıkana kadar soldan sağa çizilir
  const ruleState = useRef({ last: "" });
  useScrollWork(pillarsRef, () => {
    const box = pillarsRef.current;
    if (!box) return;
    const vh = window.innerHeight;
    const rules = box.querySelectorAll<HTMLElement>("[data-rule]");
    let key = "";
    const vals: string[] = [];
    rules.forEach((el) => {
      const top = el.getBoundingClientRect().top;
      const v = clamp((vh * 0.95 - top) / (vh * 0.45)).toFixed(3);
      vals.push(v);
      key += v;
    });
    if (key === ruleState.current.last) return;
    ruleState.current.last = key;
    rules.forEach((el, i) => { el.style.transform = `scaleX(${vals[i]})`; });
  });

  // Fotoğraf katmanı: açılış ekranı boyunca yumuşakça söner (%58 → %13), sonra sabit kalır. --t
  // (0 → 1) CSS'te fotoğraf ve açılış tülünün opaklığına çevrilir; değer değişmedikçe yazılmaz. Konuma bağlı soluklaşma hareket sayılmaz; hareketi azaltta da çalışır.
  useEffect(() => {
    const el = backdropRef.current;
    if (!el) return;
    let last = "";
    const unsub = subscribe(() => {
      const t = smooth(clamp(window.scrollY / (window.innerHeight * 0.85))).toFixed(3);
      if (t === last) return;
      last = t;
      el.style.setProperty("--t", t);
    });
    return unsub;
  }, []);

  // Net fotoğraf (K-27): sayfa yüklenip tarayıcı boşa çıkınca ekran genişliği × DPR'a uygun tek sürüm
  // iner, decode() ile hazırlanır ve küçük sürümün üstüne 400 ms'de belirir (CSS, .full). Katman sabit
  // ve mutlak konumlu; yerleşim kaymaz. Telefon/masaüstü kırpımı değişirse (pencere boyutu) eski net
  // sürüm kalkar, yenisi iner. Veri tasarrufu açıksa küçük sürüm kalır.
  useEffect(() => {
    const box = photoRef.current;
    if (!box) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) return;
    const mq = window.matchMedia(backdrop.mobileMedia);
    let current: HTMLImageElement | null = null;
    let cancelWait: (() => void) | null = null;
    let token = 0;
    const load = () => {
      const my = ++token;
      const src = pickFull(mq.matches ? backdrop.full.mobile : backdrop.full.desktop);
      const img = new Image();
      img.alt = "";
      img.decoding = "async";
      img.fetchPriority = "low";
      img.src = src;
      img.decode().then(() => {
        if (my !== token) return;
        img.className = s.full;
        box.append(img);
        current?.remove();
        current = img;
      }, () => {});
    };
    cancelWait = afterLoad(load);
    const onChange = () => {
      token++;
      current?.remove();
      current = null;
      load();
    };
    mq.addEventListener("change", onChange);
    return () => {
      token++;
      cancelWait?.();
      mq.removeEventListener("change", onChange);
      current?.remove();
    };
  }, [backdrop]);

  // Zemin: Misyon bölümü ekranın altından girerken adaçayına geçer; sayfanın sonuna yaklaşırken kırık
  // beyaza döner ve footer ekrana girmeden tamamlanır. Yalnızca renk (boyama), yerleşim yok; değer
  // değişmedikçe yazılmaz. Hareket değil, hareketi azaltta da çalışır.
  useEffect(() => {
    const root = document.documentElement;
    const a = pillarsRef.current;
    const b = paperRef.current;
    if (!a || !b) return;
    let last = "";
    const unsub = subscribe(() => {
      const vh = window.innerHeight;
      const inT = smooth(clamp((vh * 0.9 - a.getBoundingClientRect().top) / (vh * 0.6)));
      const outT = smooth(clamp((vh * 1.4 - b.getBoundingClientRect().bottom) / (vh * 0.4)));
      const t = inT * (1 - outT);
      const rgb = OFFWHITE.map((c, i) => Math.round(c + (SAGE[i] - c) * t)).join(",");
      if (rgb === last) return;
      last = rgb;
      root.style.setProperty("--page-bg", `rgb(${rgb})`);
    });
    return () => { unsub(); root.style.removeProperty("--page-bg"); };
  }, []);

  const { who, pillars, process } = aboutPage;

  return (
    <>
      {/* JS yoksa satır maskeleri açık kalsın; fotoğraf katmanı kalıcı (soluk, tüllü) halde dursun */}
      <noscript>
        <style>{`[data-reveal] .w > span{transform:none!important}[data-rule]{transform:none!important}[data-backdrop]{--t:1}`}</style>
      </noscript>

      {/* Sabit fotoğraf katmanı ve kırık beyaz tül (K-26); dekoratif */}
      <div ref={backdropRef} className={s.backdrop} data-backdrop aria-hidden="true">
        <div ref={photoRef} className={s.photo}>
          <picture>
            <source media={backdrop.mobileMedia} srcSet={backdrop.preview.mobile} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={backdrop.preview.desktop} alt="" fetchPriority="high" decoding="async" />
          </picture>
        </div>
      </div>

      <section className={s.hero} aria-labelledby="hakkimizda-baslik">
        <h1 id="hakkimizda-baslik" ref={titleRef} className={s.title} data-reveal="wait">
          <Words text={aboutPage.title} />
        </h1>
        <p ref={sloganRef} className={s.slogan} data-reveal="wait">
          <Words text={aboutPage.slogan} />
        </p>
      </section>

      <section ref={maniRef} className={s.manifesto}>
        <div className={s.maniSticky}>
          <p ref={maniTextRef} className={s.maniText}>
            <Words text={aboutPage.manifesto} />
          </p>
        </div>
      </section>

      <div ref={paperRef} className={s.paper}>
        <section className={s.who} aria-labelledby="biz-kimiz">
          <h2 id="biz-kimiz" className={s.h2}>{who.title}</h2>
          <div className={s.whoText}>
            {who.paragraphs.map((t, i) => (
              <p key={t.slice(0, 24)} ref={whoRefs[i]} className={s.lead} data-reveal="wait">
                <Words text={t} />
              </p>
            ))}
          </div>
        </section>

        <section ref={pillarsRef} className={s.pillars} aria-label={pillars.label}>
          <ol className={s.pillarList}>
            {pillars.items.map((it, i) => (
              <li key={it.title} className={s.pillar}>
                <span className={s.rule} data-rule aria-hidden="true" />
                <span className={s.bigNum} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h2 className={s.pillarTitle}>{it.title}</h2>
                <p className={s.pillarText}>{it.text}</p>
              </li>
            ))}
          </ol>
          <span className={s.rule} data-rule aria-hidden="true" />
        </section>

        <section className={s.process} aria-labelledby="nasil-calisiyoruz">
          <h2 id="nasil-calisiyoruz" className={s.h2}>{process.title}</h2>
          <ol className={s.steps}>
            {process.steps.map((st, i) => (
              <li key={st.title} className={s.step}>
                <span className={s.num} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <strong className={s.stepTitle}>{st.title}</strong>
                <span className={s.stepText}>{st.text}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
