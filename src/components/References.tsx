"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { references } from "@/content/site";
import { useCoverEntry } from "@/lib/cover";
import { useInView } from "@/lib/useInView";
import { prefersReducedMotion, subscribe } from "@/lib/ticker";
import { Eye } from "./Logo";
import s from "./References.module.css";

/*
 * Referanslarımız (K-23). Yorumların üstüne biner (lib/cover.ts; yorum kartı yapışık kalıp geri
 * çekilir). Açık baskı kâğıdı rengi kart, normal akış; footer arkasından gelir.
 * İki şerit: üstte marka adları dev Archivo dar kalın, sırayla dolu ve kontur, aralarında turuncu göz;
 * altta tek renkli logolar ters yönde. Logolar CSS maskesi: rengi CSS verir, üzerine gelince turuncu.
 *
 * Hız: tek ticker döngüsünden. Sayfa kaydırma hızı (scrollY farkı / süre) hedef hıza eklenir:
 * aşağı hızlı kaydırınca hızlanır, yukarı kaydırınca yön değiştirir; kaydırma durunca hız yumuşakça
 * normale döner. Bölüm görünmüyorken abonelik kalkar. Hareketi azalt: şerit yok, iki düz ızgara.
 * Şeritte içerik ekranı dolduracak kadar kopyalanır; ilki ekran okuyucuya açık, kopyalar aria-hidden.
 */

const BASE = 0.045;    // px/ms, normal hız
const BOOST = 0.5;     // kaydırma hızının şeride eklenen payı
const EASE = 0.06;     // hedef hıza yaklaşma (kare başına)
const MAX = 2.4;       // px/ms üst sınır

type Row = { track: HTMLDivElement; set: number; x: number; dir: 1 | -1 };

export default function References() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const namesRef = useRef<HTMLDivElement>(null);
  const logosRef = useRef<HTMLDivElement>(null);
  const [still, setStill] = useState(false);
  const [copies, setCopies] = useState(2);

  // Logolar bölüm bir ekran kala yüklenir (K-20'deki gibi; açılışta inmesin)
  const near = useInView(sectionRef, { rootMargin: "100% 0px" });

  useCoverEntry(sectionRef, cardRef);

  useEffect(() => {
    if (prefersReducedMotion()) setStill(true); // tarayıcı tercihi yalnızca istemcide bilinir
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const names = namesRef.current;
    const logos = logosRef.current;
    if (still || !section || !names || !logos) return;

    const rows: Row[] = [
      { track: names, set: 0, x: 0, dir: -1 },
      { track: logos, set: 0, x: 0, dir: 1 },
    ];

    // Bir kopyanın genişliği; ekranı en az iki kez dolduracak kadar kopya
    const measure = () => {
      let need = 2;
      for (const r of rows) {
        const first = r.track.firstElementChild as HTMLElement | null;
        r.set = first?.offsetWidth ?? 0;
        if (r.set) need = Math.max(need, Math.ceil(window.innerWidth / r.set) + 1);
      }
      setCopies((c) => (c === need ? c : need));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(names.firstElementChild as Element);
    ro.observe(logos.firstElementChild as Element);
    document.fonts?.ready.then(measure);

    let speed = BASE;
    let lastY = window.scrollY;
    let lastT = 0;
    let unsub: (() => void) | null = null;

    const frame = (t: number) => {
      const dt = lastT ? Math.min(64, t - lastT) : 16;
      lastT = t;
      const y = window.scrollY; // Lenis bu karede yazdı
      const v = (y - lastY) / dt; // px/ms, aşağı +
      lastY = y;
      const target = Math.max(-MAX, Math.min(MAX, BASE + v * BOOST));
      speed += (target - speed) * EASE;
      for (const r of rows) {
        if (!r.set) continue;
        r.x = (r.x + speed * dt * r.dir) % r.set;
        // Sola giden şerit −set … 0, sağa giden −set … 0 aralığında tutulur
        const x = r.x > 0 ? r.x - r.set : r.x;
        r.track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      }
    };

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !unsub) {
        lastT = 0;
        lastY = window.scrollY;
        unsub = subscribe(frame);
      } else if (!e.isIntersecting && unsub) {
        unsub();
        unsub = null;
      }
    });
    io.observe(section);

    return () => {
      io.disconnect();
      ro.disconnect();
      unsub?.();
      for (const r of rows) r.track.style.transform = "";
    };
  }, [still]);

  const nameSet = (key: number) => (
    <ul key={key} className={s.nameSet} aria-hidden={key > 0 || undefined} aria-label={key ? undefined : references.namesLabel}>
      {references.names.map((n, i) => (
        <li key={n} className={s.name} data-outline={i % 2 === 1 || undefined}>
          <span>{n}</span>
          <Eye className={s.eye} />
        </li>
      ))}
    </ul>
  );

  const logoSet = (key: number) => (
    <ul key={key} className={s.logoSet} aria-hidden={key > 0 || undefined} aria-label={key ? undefined : references.logosLabel}>
      {references.logos.map((l) => (
        <li key={l.name}>
          <span
            className={s.logo}
            role="img"
            aria-label={l.name}
            style={{ "--src": near ? `url(${l.src})` : "none", width: l.width, height: l.height } as CSSProperties}
          />
        </li>
      ))}
    </ul>
  );

  const n = still ? 1 : copies;

  return (
    <section
      ref={sectionRef}
      id={references.id}
      className={s.section}
      data-mode={still ? "grid" : "marquee"}
      aria-labelledby="referanslar-title"
    >
      <div ref={cardRef} className={s.card} data-nav-tone="light">
        <h2 id="referanslar-title" className={s.title}>{references.title}</h2>
        <div className={s.row}>
          <div ref={namesRef} className={s.track}>
            {Array.from({ length: n }, (_, i) => nameSet(i))}
          </div>
        </div>
        <div className={s.row}>
          <div ref={logosRef} className={`${s.track} ${s.logoTrack}`}>
            {Array.from({ length: n }, (_, i) => logoSet(i))}
          </div>
        </div>
      </div>
    </section>
  );
}
