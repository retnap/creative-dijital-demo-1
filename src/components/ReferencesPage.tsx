"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { logoSrc, referencesPage, references, whatsappLink } from "@/content/site";
import { useLineReveal, Words } from "@/lib/reveal";
import { prefersReducedMotion } from "@/lib/ticker";
import s from "./ReferencesPage.module.css";

/*
 * Referanslar sayfası (/referanslar/, K-45). Açık sayfa (data-page="light", Hakkımızda gibi kırık beyaz).
 *  - Açılış: başlık satır satır kendi maskesinden yükselir (lib/reveal.tsx).
 *  - Kartlar: 26 marka aynı boyutta, sitenin çerçeve aralığıyla (--frame). Logolu kart: tek renkli maske
 *    (#4f4a45); üzerine gelince kart beyazlar, maske söner, logonun renkli sürümü belirir (aynı kırpım,
 *    aynı boyut, üst üste). Adlı kart: marka adı Archivo dar kalın; üzerine gelince koyulaşır.
 *    Logo kartın genişliğine göre ölçeklenir (container query): dengelenmiş 1x boyut × kart / 310 px.
 *  - Giriş: kaydırınca ekrana giren kart alttan gelir; aynı satırdakiler sütun sırasıyla 70 ms arayla.
 *    Açılışta ekranda olan kartlar sunucudan geldiği gibi görünür kalır (LCP gecikmesin).
 *  - Son: satır satır gelen başlık ve "Teklif al" (WhatsApp). Sonra footer.
 * Yalnızca transform ve opacity. Hareketi azalt: kartlar ve başlıklar doğrudan görünür.
 * Renkli sürümler tembel yüklenir (kart ekrana yaklaşınca); maskeler CSS'te, ekrana yaklaşınca.
 */

export default function ReferencesPage() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const endRef = useRef<HTMLHeadingElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useLineReveal([titleRef], "load");
  useLineReveal([endRef], "view");

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const cards = [...list.children] as HTMLElement[];
    const show = (el: HTMLElement) => { el.dataset.in = ""; };
    if (prefersReducedMotion()) {
      cards.forEach(show);
      list.dataset.ready = "";
      return;
    }

    // Kartın sütunu: aynı satırda soldan kaçıncı (offsetLeft sırası); ekran boyu değişince yeniden
    const columns = () => {
      const lefts = [...new Set(cards.map((c) => c.offsetLeft))].sort((a, b) => a - b);
      cards.forEach((c) => c.style.setProperty("--col", String(lefts.indexOf(c.offsetLeft))));
    };
    columns();
    window.addEventListener("resize", columns);
    // Açılışta zaten ekranda olan kartlar sunucudan görünür geldi: gizlenip yeniden gelmesinler (LCP).
    // Giriş hareketi yalnızca kaydırınca gelen kartlarda; açılışın hareketi başlık.
    cards.forEach((c) => { if (c.getBoundingClientRect().top < window.innerHeight) show(c); });
    list.dataset.ready = "";

    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        show(e.target as HTMLElement);
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    cards.forEach((c) => io.observe(c));
    return () => { io.disconnect(); window.removeEventListener("resize", columns); };
  }, []);

  const { end } = referencesPage;

  return (
    <>
      {/* JS yoksa başlık maskeleri ve kartlar açık kalsın */}
      <noscript>
        <style>{`[data-reveal] .w > span{transform:none!important}[data-cards] > li{opacity:1!important;transform:none!important}`}</style>
      </noscript>

      <section className={s.hero} aria-labelledby="referanslar-baslik">
        <h1 id="referanslar-baslik" ref={titleRef} className={s.title} data-reveal="wait">
          <Words text={referencesPage.title} />
        </h1>
      </section>

      <ul ref={listRef} className={s.grid} data-cards aria-label={referencesPage.listLabel}>
        {references.brands.map((b) => (
          <li key={b.name} className={s.card} data-kind={b.logo ? "logo" : "name"}>
            {b.logo ? (
              <span className={s.logo} style={{ "--w": b.width, "--h": b.height } as CSSProperties}>
                <span
                  className={s.mask}
                  aria-hidden="true"
                  style={{ "--src": `url(${logoSrc(b.logo)})` } as CSSProperties}
                />
                {/* eslint-disable-next-line @next/next/no-img-element -- statik çıktı, görsel optimizasyonu yok */}
                <img
                  className={s.color}
                  src={logoSrc(b.logo, true)}
                  alt={b.name}
                  width={b.width! * 2}
                  height={b.height! * 2}
                  loading="lazy"
                  decoding="async"
                />
              </span>
            ) : (
              <span className={s.name}>{b.name}</span>
            )}
          </li>
        ))}
      </ul>

      <section className={s.end} aria-labelledby="referanslar-son">
        <h2 id="referanslar-son" ref={endRef} className={s.endTitle} data-reveal="wait">
          <Words text={end.title} />
        </h2>
        <a className={s.button} href={whatsappLink(end.message)} target="_blank" rel="noopener noreferrer" aria-label={end.aria}>
          <span className="swap"><span>{end.button}</span></span>
        </a>
      </section>
    </>
  );
}
