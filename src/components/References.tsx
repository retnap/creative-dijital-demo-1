"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { logoSrc, references, referencesPage } from "@/content/site";
import { useCoverEntry } from "@/lib/cover";
import { useInView } from "@/lib/useInView";
import { prefersReducedMotion, subscribe } from "@/lib/ticker";
import { Arrow } from "./Arrow";
import s from "./References.module.css";

/*
 * Referanslarımız (K-23, K-45). Yorumların üstüne biner (lib/cover.ts; yorum kartı yapışık kalıp geri
 * çekilir). Açık baskı kâğıdı rengi kart, normal akış; footer arkasından gelir.
 * Tek şerit: logosu olan markalar (20), tek renkli. Logolar CSS maskesi: rengi CSS verir, üzerine gelince
 * turuncu. Altta /referanslar/ sayfasına bağlantı (bütün markalar orada; büyük yazı şeridi K-45'te kalktı).
 *
 * Hız: tek ticker döngüsünden. Sayfa kaydırma hızı (scrollY farkı / süre) hedef hıza eklenir:
 * aşağı hızlı kaydırınca hızlanır, yukarı kaydırınca yön değiştirir; kaydırma durunca hız yumuşakça
 * normale döner. Bölüm görünmüyorken abonelik kalkar. Hareketi azalt: şerit yok, düz ızgara.
 * Şeritte içerik ekranı dolduracak kadar kopyalanır; ilki ekran okuyucuya açık, kopyalar aria-hidden.
 */

const BASE = 0.045;    // px/ms, normal hız
const BOOST = 0.5;     // kaydırma hızının şeride eklenen payı
const EASE = 0.06;     // hedef hıza yaklaşma (kare başına)
const MAX = 2.4;       // px/ms üst sınır

const LOGOS = references.brands.filter((b) => b.logo);

export default function References() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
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
    const track = logosRef.current;
    if (still || !section || !track) return;

    let set = 0; // bir kopyanın genişliği
    let x = 0;

    // Ekranı en az iki kez dolduracak kadar kopya
    const measure = () => {
      set = (track.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
      const need = set ? Math.max(2, Math.ceil(window.innerWidth / set) + 1) : 2;
      setCopies((c) => (c === need ? c : need));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track.firstElementChild as Element);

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
      if (!set) return;
      // Sağa akar; −set … 0 aralığında tutulur
      x = (x + speed * dt) % set;
      const tx = x > 0 ? x - set : x;
      track.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0)`;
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
      track.style.transform = "";
    };
  }, [still]);

  const logoSet = (key: number) => (
    <ul key={key} className={s.logoSet} aria-hidden={key > 0 || undefined} aria-label={key ? undefined : references.logosLabel}>
      {LOGOS.map((l) => (
        <li key={l.name}>
          <span
            className={s.logo}
            role="img"
            aria-label={l.name}
            style={{ "--src": near ? `url(${logoSrc(l.logo!)})` : "none", width: l.width, height: l.height } as CSSProperties}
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
          <div ref={logosRef} className={`${s.track} ${s.logoTrack}`}>
            {Array.from({ length: n }, (_, i) => logoSet(i))}
          </div>
        </div>
        <a className={s.all} href={referencesPage.path}>
          {references.allLink}
          <Arrow className={s.allArrow} />
        </a>
      </div>
    </section>
  );
}
