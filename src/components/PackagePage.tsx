"use client";
import { useRef } from "react";
import { fullServices, packagePage, products, whatsappLink, type GroupId, type Package } from "@/content/site";
import { useLineReveal, Words } from "@/lib/reveal";
import { Arrow } from "./Arrow";
import { ShootIcon } from "./ShootIcon";
import s from "./PackagePage.module.css";

/*
 * Paket sayfası (/paketler/[slug]/, K-30). Hakkımızda gibi açık sayfa: zemin kırık beyaz, kart animasyonu
 * ve kartlı geçiş yok; yalnızca yazı hareketi (lib/reveal.tsx).
 *  - Açılış: paketin kart renginde panel (Starter beyaz, Premium --forest, Dijital 360° --orange-burnt),
 *    numara, ad, slogan, çekim rozeti ve kamera karesi. Ad ve slogan satır satır kendi maskesinden yükselir.
 *  - Premium: açılışta "kimler için" cümlesinin yerine büyük vurgulu çekim bloğu, Stüdyo sayfasına bağlantı (K-40).
 *  - Hizmetler: paketin tam içeriği (fullServices, K-40): Premium'da Starter'ın, Dijital 360°'ta üç paketin
 *    bütün maddeleri gruplar altında tek tek. Her grubun maddeleri ekrana girerken satır satır gelir. Boş grup
 *    burada gösterilmez, karşılaştırmada notuyla görünür.
 *  - Karşılaştırma: geniş ekranda tablo (satır grup, sütun paket); ≤ 860 px'te paket paket açılan liste
 *    (<details>, bu sayfanın paketi açık). İkisi de HTML'de; görünmeyen CSS ile gizli.
 *  - Son: WhatsApp butonu (paket adı mesajda) ve diğer iki pakete geçiş. Sonra footer.
 * Hareketi azalt: metin doğrudan görünür (useLineReveal). JS yoksa <noscript> stili maskeleri açar.
 */

const ALL = products.packages;
const bySlug = (slug?: string) => ALL.find((p) => p.slug === slug);

export default function PackagePage({ slug }: { slug: string }) {
  const pkg = bySlug(slug) as Package;
  const full = fullServices(pkg);
  const others = ALL.filter((p) => p.slug !== pkg.slug);
  const groups = products.groups.filter((g) => full[g.id].length > 0);

  const titleRef = useRef<HTMLHeadingElement>(null);
  const sloganRef = useRef<HTMLParagraphElement>(null);
  const servicesRef = useRef<HTMLElement>(null);

  useLineReveal([titleRef, sloganRef], "load");
  useLineReveal(
    () => Array.from(servicesRef.current?.querySelectorAll<HTMLElement>("[data-reveal]") ?? []),
    "view",
  );

  const cta = packagePage.cta;

  return (
    <>
      <noscript>
        <style>{`[data-reveal] .w > span{transform:none!important}`}</style>
      </noscript>

      <section className={s.hero} aria-labelledby="paket-baslik">
        <div className={s.panel} data-tone={pkg.tone} data-nav-tone={pkg.tone === "white" ? "light" : "dark"}>
          <div className={s.heroText}>
            <p className={s.num}>{pkg.num}</p>
            <h1 id="paket-baslik" ref={titleRef} className={s.title} data-reveal="wait">
              <Words text={pkg.name} />
            </h1>
            <p ref={sloganRef} className={s.slogan} data-reveal="wait">
              <Words text={pkg.slogan} />
            </p>
            <p className={s.shoot}>
              <ShootIcon className={s.shootIcon} />
              {pkg.shoot}
            </p>
            {pkg.audience && <p className={s.audience}>{pkg.audience}</p>}
            {pkg.highlight && (
              <div className={s.highlight}>
                <p className={s.highlightText}>{pkg.highlight.text}</p>
                <a className={s.highlightLink} href={pkg.highlight.href}>
                  {pkg.highlight.link}
                  <Arrow className={s.arrow} />
                </a>
              </div>
            )}
          </div>
          <div className={s.media}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={pkg.image.src}
              srcSet={`${pkg.image.small} 480w, ${pkg.image.src} 800w`}
              sizes="(max-width: 860px) 92vw, 44vw"
              width={800}
              height={500}
              alt={pkg.image.alt}
              fetchPriority="high"
              decoding="async"
            />
          </div>
        </div>
      </section>

      <div className={s.paper}>
        <section ref={servicesRef} className={s.services} aria-labelledby="paket-hizmetler">
          <h2 id="paket-hizmetler" className={s.h2}>
            {packagePage.servicesTitle}
          </h2>
          <div className={s.groups}>
            {groups.map((g) => (
              <section key={g.id} className={s.group} aria-labelledby={`grup-${g.id}`}>
                <h3 id={`grup-${g.id}`} className={s.groupTitle}>{g.title}</h3>
                <ul className={s.groupItems} data-reveal="wait">
                  {full[g.id].map((it) => (
                    <li key={it}><Words text={it} /></li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>

        <section className={s.compare} aria-labelledby="paket-karsilastirma">
          <div className={s.compareHead}>
            <h2 id="paket-karsilastirma" className={s.h2}>{packagePage.compare.title}</h2>
            <p className={s.compareText}>{packagePage.compare.text}</p>
          </div>

          {/* Geniş ekran: tablo */}
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th scope="col" className={s.groupHead}>{packagePage.compare.groupHead}</th>
                  {ALL.map((p) => (
                    <th key={p.slug} scope="col" data-current={p.slug === pkg.slug || undefined}>
                      <a href={p.href} className={s.colLink} aria-current={p.slug === pkg.slug ? "page" : undefined}>
                        <span className={s.colNum}>{p.num}</span>
                        <span className={s.colName}>{p.name}</span>
                      </a>
                      <span className={s.colShoot}>{p.shoot}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.groups.map((g) => (
                  <tr key={g.id}>
                    <th scope="row">{g.title}</th>
                    {ALL.map((p) => (
                      <td key={p.slug} data-current={p.slug === pkg.slug || undefined}>
                        <Cell pkg={p} group={g.id} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Dar ekran: paket paket açılan liste */}
          <div className={s.accordion}>
            {ALL.map((p) => (
              <details key={p.slug} className={s.acc} data-tone={p.tone} open={p.slug === pkg.slug}>
                <summary className={s.accSum}>
                  <span className={s.colNum}>{p.num}</span>
                  <span className={s.accName}>{p.name}</span>
                  <span className={s.accShoot}>{p.shoot}</span>
                  <span className={s.accIcon} aria-hidden="true" />
                </summary>
                <div className={s.accBody}>
                  {products.groups.map((g) => (
                    <div key={g.id} className={s.accGroup}>
                      <h3 className={s.accGroupTitle}>{g.title}</h3>
                      <Cell pkg={p} group={g.id} />
                    </div>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </section>

        <section className={s.end} aria-labelledby="paket-son">
          <div className={s.ctaBox}>
            <h2 id="paket-son" className={s.ctaTitle}>{cta.title}</h2>
            <p className={s.ctaText}>{cta.text}</p>
            <a
              className={s.ctaButton}
              href={whatsappLink(cta.message(pkg.name))}
              target="_blank"
              rel="noopener"
              aria-label={cta.buttonAria(pkg.name)}
            >
              <WhatsAppIcon />
              <span className="swap"><span>{cta.button}</span></span>
            </a>
          </div>

          <nav className={s.others} aria-label={packagePage.others}>
            <h2 className={s.othersTitle}>{packagePage.others}</h2>
            <ul>
              {others.map((p) => (
                <li key={p.slug}>
                  <a href={p.href} className={s.other} data-tone={p.tone} aria-label={packagePage.otherAria(p.name)}>
                    <span className={s.otherNum}>{p.num}</span>
                    <span className={s.otherName}>{p.name}</span>
                    <span className={s.otherSlogan}>{p.slogan}</span>
                    <span className={s.otherShoot}>{p.shoot}</span>
                    <Arrow className={s.otherArrow} />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </section>
      </div>
    </>
  );
}

/** Karşılaştırma hücresi: grubun maddeleri ya da boşsa kısa not */
function Cell({ pkg, group }: { pkg: Package; group: GroupId }) {
  const items = fullServices(pkg)[group];
  if (!items.length) return <p className={s.note}>{pkg.empty[group] ?? ""}</p>;
  return (
    <ul className={s.cellList}>
      {items.map((it) => <li key={it}>{it}</li>)}
    </ul>
  );
}

function WhatsAppIcon() {
  return (
    <svg className={s.waIcon} viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.2 21.8l5.1-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-3-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.5 2.5 0 0 0 1.7-1.2 2 2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3Z"
      />
    </svg>
  );
}
