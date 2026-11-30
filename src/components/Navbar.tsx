"use client";
import { useEffect, useRef, useState } from "react";
import { brand, nav, whatsappLink } from "@/content/site";
import { Eye } from "@/components/Logo";
import { subscribe } from "@/lib/ticker";
import s from "./Navbar.module.css";

/*
 * Sabit üst menü (K-12). Ortada hap biçiminde kapsül: göz simgesi, ayraç, bağlantılar, WhatsApp.
 * Kamera sahnesinde şeffaf (açık metin); nav.solidFrom bölümündeki kartın üst kenarı
 * ([data-nav-edge], K-14) kapsülün alt kenarına değince beyaz zemin + koyu metin. Sonraki bölümler de bu bölümün altında kaldığı için
 * sayfanın geri kalanında beyaz kalır; geri kaydırınca yeniden şeffaf olur.
 * Mobilde (≤ 640 px) bağlantılar "menü." düğmesiyle açılan panelde.
 */
export default function Navbar() {
  const headerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const capsuleRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);

  // Şeffaf ↔ beyaz: tek ticker döngüsünden, yalnızca durum değişince DOM'a yazar
  useEffect(() => {
    const header = headerRef.current;
    const capsule = capsuleRef.current;
    const section = document.getElementById(nav.solidFrom);
    const target = section?.querySelector<HTMLElement>("[data-nav-edge]") ?? section;
    if (!header || !capsule || !target) return;
    let solid: boolean | null = null;
    return subscribe(() => {
      // Kapsülün alt kenarı (mobil panel gizliyken de yer kapladığı için .inner değil)
      const line = capsule.getBoundingClientRect().bottom;
      const next = target.getBoundingClientRect().top <= line;
      if (next === solid) return;
      solid = next;
      header.dataset.solid = String(next);
    });
  }, []);

  // Açık menü: Esc ve dışarı tıklama kapatır
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onDown = (e: PointerEvent) => {
      if (innerRef.current && !innerRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header ref={headerRef} className={s.nav} data-solid="false">
      <div ref={innerRef} className={s.inner}>
        <nav ref={capsuleRef} className={s.capsule} aria-label={nav.aria}>
          <a href={nav.homeHref} className={s.home} aria-label={brand.name}>
            <Eye className={s.eye} innerClass={s.eyeInner} />
          </a>
          <span className={s.rule} aria-hidden="true" />
          <ul className={s.links}>
            {nav.links.map((l) => (
              <li key={l.href}><a href={l.href}>{l.label}</a></li>
            ))}
          </ul>
          <button
            type="button"
            className={s.menuBtn}
            aria-expanded={open}
            aria-controls="menu-panel"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? nav.close : nav.menu}
          </button>
          <a className={s.cta} href={whatsappLink(brand.ctaMessage)} target="_blank" rel="noopener" aria-label={brand.ctaAria}>
            {brand.cta}
          </a>
        </nav>

        <div id="menu-panel" className={s.panel} data-open={open} inert={!open}>
          <ul>
            {nav.links.map((l) => (
              <li key={l.href}><a href={l.href} onClick={close}>{l.label}</a></li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
}
