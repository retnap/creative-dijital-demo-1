"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { studio, whatsappLink } from "@/content/site";
import { useLineReveal, Words } from "@/lib/reveal";
import { clamp, prefersReducedMotion, subscribe } from "@/lib/ticker";
import s from "./StudioPage.module.css";

/*
 * Stüdyo sayfası (/studyo/, K-42). Koyu sayfa: stüdyonun karanlığı, kamera sahnesinin zemini (--set).
 *  - Açılış: çerçeveli tam ekran fotoğraf (yoksa ışıklı yer tutucu), başlık satır satır kendi maskesinden
 *    yükselir (Hakkımızda gibi, lib/reveal.tsx), açıklama yanında.
 *  - Set turu: yapışkan sahne; dikey kaydırma kareleri yatayda ilerletir (kamera kaydırması gibi).
 *    Kareler kontakt baskısındaki gibi farklı boyut ve hizada; her birinin altında "Konsept 01 — …".
 *    Altta ince turuncu ilerleme çizgisi. Bölümün yüksekliği kayan mesafeden hesaplanır.
 *  - Son: büyük başlık satır satır gelir, "Stüdyo çekimi için teklif al" butonu. Sonra footer.
 * Fotoğraflar derlemede bulunur (app/studyo/page.tsx); dosya yoksa yer tutucu (.ph) çizilir.
 * Tek döngü (ticker.ts), yalnızca tur ekrandayken; yalnızca transform yazılır, değer değişmedikçe yazılmaz.
 * Hareketi azalt: yapışma yok, kareler parmakla/yatay kaydırılan bir şerit; başlıklar doğrudan görünür.
 */

/** Karelerin biçimi ve şeritteki hizası (kontakt baskısı ritmi); sırayla tekrar eder */
const FRAMES = [
  { ar: "4 / 5", h: 0.78, y: "end" },
  { ar: "3 / 2", h: 0.56, y: "start" },
  { ar: "1 / 1", h: 0.66, y: "center" },
  { ar: "3 / 4", h: 0.84, y: "end" },
  { ar: "16 / 10", h: 0.5, y: "start" },
  { ar: "4 / 5", h: 0.72, y: "center" },
] as const;

type Photos = { hero: string; concepts: string[] };

export default function StudioPage({ photos }: { photos: Photos }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const endRef = useRef<HTMLHeadingElement>(null);
  const tourRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useLineReveal([titleRef], "load");
  useLineReveal([endRef], "view");

  // Set turu: dikey kaydırma → yatay ilerleme
  useEffect(() => {
    const tour = tourRef.current;
    const stage = stageRef.current;
    const track = trackRef.current;
    const bar = barRef.current;
    if (!tour || !stage || !track || !bar || prefersReducedMotion()) return;

    let distance = 0;
    const measure = () => {
      distance = Math.max(0, track.scrollWidth - stage.clientWidth);
      tour.style.height = `${distance + window.innerHeight}px`;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    ro.observe(track);

    let last = "";
    const work = () => {
      const p = distance ? clamp(-tour.getBoundingClientRect().top / distance) : 0;
      const key = p.toFixed(4);
      if (key === last) return;
      last = key;
      track.style.transform = `translate3d(${(-p * distance).toFixed(1)}px, 0, 0)`;
      bar.style.transform = `scaleX(${key})`;
    };
    let unsub: (() => void) | null = null;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !unsub) unsub = subscribe(work);
      else if (!e.isIntersecting && unsub) { work(); unsub(); unsub = null; }
    });
    io.observe(tour);
    return () => { io.disconnect(); ro.disconnect(); unsub?.(); tour.style.height = ""; };
  }, []);

  const { hero, tour, end } = studio;

  return (
    <>
      <noscript>
        <style>{`[data-reveal] .w > span{transform:none!important}`}</style>
      </noscript>

      <section className={s.hero} aria-labelledby="studyo-baslik">
        <div className={s.heroFrame}>
          {photos.hero ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className={s.heroImg} src={photos.hero} alt={hero.alt} fetchPriority="high" decoding="async" />
          ) : (
            <div className={`${s.ph} ${s.heroPh}`} data-light="tungsten" aria-hidden="true" />
          )}
          <div className={s.heroText}>
            <h1 id="studyo-baslik" ref={titleRef} className={s.title} data-reveal="wait">
              <Words text={hero.title} />
            </h1>
            <p className={s.lede}>{hero.text}</p>
          </div>
        </div>
      </section>

      <section ref={tourRef} className={s.tour} aria-labelledby="studyo-konseptler">
        <div ref={stageRef} className={s.stage}>
          <div className={s.tourHead}>
            <h2 id="studyo-konseptler" className={s.h2}>{tour.title}</h2>
            <p className={s.tourText}>{tour.text}</p>
          </div>
          <ul ref={trackRef} className={s.track}>
            {studio.concepts.map((c, i) => {
              const f = FRAMES[i % FRAMES.length];
              const src = photos.concepts[i];
              const label = tour.label(c.num, c.name);
              return (
                <li
                  key={c.num}
                  className={s.frame}
                  style={{ "--ar": f.ar, "--h": f.h, alignSelf: f.y } as CSSProperties}
                >
                  <figure>
                    <div className={s.shot}>
                      {src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={src} alt={c.alt || label} loading="lazy" decoding="async" />
                      ) : (
                        <div className={s.ph} data-light={c.light} aria-hidden="true" />
                      )}
                    </div>
                    <figcaption className={s.caption}>{label}</figcaption>
                  </figure>
                </li>
              );
            })}
          </ul>
          <span className={s.rail} aria-hidden="true">
            <span ref={barRef} className={s.bar} />
          </span>
        </div>
      </section>

      <section className={s.end} aria-labelledby="studyo-son">
        <h2 id="studyo-son" ref={endRef} className={s.endTitle} data-reveal="wait">
          <Words text={end.title} />
        </h2>
        <a className={s.button} href={whatsappLink(end.message)} target="_blank" rel="noopener" aria-label={end.aria}>
          <span className="swap"><span>{end.button}</span></span>
        </a>
      </section>
    </>
  );
}
