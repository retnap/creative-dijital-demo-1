"use client";
import { brand, contact, footer, nav, products, services, whatsappLink } from "@/content/site";
import { SELECT_PACKAGE, SELECT_SERVICE, select } from "@/lib/select";
import { Arrow } from "./Arrow";
import { Eye, EYE } from "./Logo";
import s from "./Footer.module.css";

/*
 * Footer (K-22). Sayfanın sonu; yorumlardan sonra normal akışla gelir (cover.ts yok).
 * Yanık turuncu CTA kartı beyaz panelin üst kenarına yarı yarıya biner: ızgarada kart 1–2. satırları,
 * panel zemini 2–3. satırları kaplar; iki 1fr satır kartın yüksekliğini eşit böler, ölçüm gerekmez.
 * Kartın zemininde göz simgesinin dış hatlarından türetilmiş çok soluk, büyük kıvrımlar.
 * Hizmet ve paket bağlantıları bölüme kayar (Lenis anchors) ve o sekmeyi/paketi seçer (lib/select.ts).
 * Sosyal medya: adres "#" ise ikon gösterilmez.
 * Başka sayfada (base="/", K-24) bölüm bağlantıları anasayfaya gider, sekme/paket seçimi yapılmaz.
 */

const PHONE_HREF = `tel:+${contact.phoneIntl}`;

const SOCIAL = [
  {
    key: "instagram" as const,
    href: contact.instagram,
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" />
      </svg>
    ),
  },
  {
    key: "linkedin" as const,
    href: contact.linkedin,
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4.5" y="9.5" width="3" height="10" fill="currentColor" />
        <circle cx="6" cy="5.8" r="1.8" fill="currentColor" />
        <path d="M10.5 9.5h2.9v1.4c.6-1 1.8-1.7 3.3-1.7 2.5 0 3.8 1.5 3.8 4.4v5.9h-3v-5.4c0-1.4-.6-2.2-1.8-2.2-1.3 0-2.2.9-2.2 2.4v5.2h-3z" fill="currentColor" />
      </svg>
    ),
  },
].filter((x) => /^https?:\/\//.test(x.href));

export default function Footer({ base = "" }: { base?: string }) {
  const home = !base;
  return (
    <footer className={s.footer} data-nav-tone="dark">
      <div className={s.cta}>
        <svg className={s.lines} viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {/* Göz simgesinin dış hattı, büyütülmüş ve iç içe: kartın kenarlarından taşan kıvrımlar */}
          <g fill="none" stroke="currentColor" strokeWidth="2.6" vectorEffect="non-scaling-stroke">
            <path d={EYE.outer} transform="translate(-260 -120) rotate(-14) scale(11)" vectorEffect="non-scaling-stroke" />
            <path d={EYE.outer} transform="translate(-130 -40) rotate(-14) scale(8.6)" vectorEffect="non-scaling-stroke" />
            <path d={EYE.outer} transform="translate(560 120) rotate(-14) scale(7.4)" vectorEffect="non-scaling-stroke" />
            <path d={EYE.outer} transform="translate(680 190) rotate(-14) scale(5.4)" vectorEffect="non-scaling-stroke" />
          </g>
        </svg>
        <h2 className={s.title}>
          {footer.cta.title.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h2>
        <p className={s.text}>{footer.cta.text}</p>
        <a
          className={s.button}
          href={whatsappLink(brand.ctaMessage)}
          target="_blank"
          rel="noopener"
          aria-label={footer.cta.buttonAria}
        >
          <span className="swap"><span>{footer.cta.button}</span></span>
        </a>
      </div>

      <div className={s.panel} aria-hidden="true" data-nav-tone="light" />

      <div className={s.inner}>
        <div className={s.brand}>
          <a href={base || nav.homeHref} className={s.logo}>
            <Eye className={s.eye} />
            <span>{brand.name}</span>
          </a>
          <p className={s.intro}>{footer.intro}</p>
          <a className={s.more} href={footer.references.href}>
            {footer.references.label}
            <Arrow className={s.moreArrow} />
          </a>
          {SOCIAL.length > 0 && (
            <ul className={s.social} aria-label={footer.socialAria}>
              {SOCIAL.map((x) => (
                <li key={x.key}>
                  <a href={x.href} target="_blank" rel="noopener" aria-label={footer.social[x.key]}>
                    {x.icon}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav className={s.cols} aria-label={brand.name}>
          <div className={s.col}>
            <h3 className={s.head}>{footer.columns.services}</h3>
            <ul>
              {services.items.map((it, i) => (
                <li key={it.title}>
                  <a href={`${base}#${services.id}`} onClick={home ? () => select(SELECT_SERVICE, i) : undefined}>{it.title}</a>
                </li>
              ))}
            </ul>
          </div>
          <div className={s.col}>
            <h3 className={s.head}>{footer.columns.products}</h3>
            <ul>
              {products.packages.map((p, i) => (
                <li key={p.name}>
                  {/* Detay sayfaları açılana kadar Ürünlerimiz bölümüne gider (K-17, detailsLive) */}
                  <a
                    href={products.detailsLive ? p.href : `${base}#${products.id}`}
                    onClick={products.detailsLive || !home ? undefined : () => select(SELECT_PACKAGE, i)}
                  >
                    {p.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className={s.col}>
            <h3 className={s.head}>{footer.columns.contact}</h3>
            <ul>
              <li><a href={PHONE_HREF}>{contact.phoneDisplay}</a></li>
              <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
              {contact.offices.map((o) => (
                <li key={o.city} className={s.office}>
                  {o.line ? <>{o.line}<br />{o.city}</> : o.city}
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <p className={s.copy}>{footer.copyright}</p>
      </div>
    </footer>
  );
}
