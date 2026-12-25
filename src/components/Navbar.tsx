"use client";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";
import { brand, contact, nav, whatsappLink } from "@/content/site";
import { Eye } from "@/components/Logo";
import { subscribe } from "@/lib/ticker";
import s from "./Navbar.module.css";

/*
 * Sabit üst menü (K-12). Ortada hap biçiminde kapsül: göz simgesi, ayraç, bağlantılar, WhatsApp.
 * Kamera sahnesinde şeffaf (açık metin); nav.solidFrom bölümündeki kartın üst kenarı
 * ([data-nav-edge], K-14) kapsülün alt kenarına değince beyaz zemin + koyu metin. Sonraki bölümler de bu bölümün altında kaldığı için
 * sayfanın geri kalanında beyaz kalır; geri kaydırınca yeniden şeffaf olur.
 * Başka sayfada (base="/", ör. Hakkımızda, K-24): bölüm bağlantıları anasayfaya gider ("/#hizmetler"),
 * kapsül baştan beyaz (solid).
 *
 * Mobil (≤ 640 px, K-28): kapsülde göz, kısa "Teklif al" (WhatsApp, K-38) ve iki çizgili menü düğmesi. Düğme ekranı
 * kaplayan kırık beyaz paneli açar; bağlantılar satır satır maskeden yükselir, altta telefon, e-posta ve
 * tam genişlik WhatsApp butonu. Açıkken: odak düğme + panel içinde döner, Esc kapatır ve odağı düğmeye
 * verir (döngüye kapsüldeki göz ve teklif butonu da girer; onlara basınca menü kapanır), sayfa kaymaz (Lenis durur, html taşması gizli). Bağlantıya basınca menü kapanır ve bölüme kayar.
 */

const DESKTOP = "(min-width: 641px)";
/** Sol üst logo kapsülle arasında rahat boşluk kalan genişlikte görünür (Navbar.module.css'teki sorguyla aynı) */
const LOGO_WIDE = "(min-width: 1340px)";
/** Logonun zemini bu noktada okunur: yazının başı (göz 38 px + 10 px aralık + biraz) */
const LOGO_PROBE_X = 56;
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const getLenis = () => (window as unknown as { __lenis?: Lenis }).__lenis;

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.42.25-.69.25-1.29.18-1.41-.08-.12-.28-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9a11.82 11.82 0 0 0-3.48-8.4Z"
      />
    </svg>
  );
}

export default function Navbar({ base = "", solid: alwaysSolid = false }: { base?: string; solid?: boolean }) {
  const headerRef = useRef<HTMLElement>(null);
  const capsuleRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  // Esc ya da düğmeyle kapanınca odak düğmeye döner; bağlantıyla kapanınca dönmez (sayfa kayıyor)
  const returnFocus = useRef(true);

  const path = usePathname().replace(/\/?$/, "/");

  // Tek ticker döngüsünden, yalnızca durum değişince DOM'a yazar:
  // 1) Kapsül şeffaf ↔ beyaz (yalnızca açılış sahnesi olan sayfada).
  // 2) Sol üst logonun rengi (K-44): kapsülün alt kenarı hizasında logonun altındaki zemin. Zeminler
  //    [data-nav-tone="dark|light"] ile işaretli; üst üste binenlerden DOM'da sonra geleni (örten bölüm) geçerli.
  //    İşaretli zemin yoksa sayfanın zemini: açık sayfa (data-page="light") açık, öbürleri koyu.
  //    Anasayfada Hizmetler kartı hem kapsülün izlediği kenar hem açık zemin: ikisi aynı anda döner.
  useEffect(() => {
    const header = headerRef.current;
    const capsule = capsuleRef.current;
    const logo = logoRef.current;
    if (!header || !capsule || !logo) return;
    const section = alwaysSolid ? null : document.getElementById(nav.solidFrom);
    const edge = section?.querySelector<HTMLElement>("[data-nav-edge]") ?? section;
    const surfaces = [...document.querySelectorAll<HTMLElement>("[data-nav-tone]")];
    const pageTone = document.querySelector('[data-page="light"]') ? "light" : "dark";
    const wide = window.matchMedia(LOGO_WIDE);
    let solid: boolean | null = null;
    let tone: string | null = null;
    return subscribe(() => {
      const line = capsule.getBoundingClientRect().bottom;
      if (edge) {
        const next = edge.getBoundingClientRect().top <= line;
        if (next !== solid) {
          solid = next;
          header.dataset.solid = String(next);
        }
      }
      if (!wide.matches) return;
      const x = logo.offsetLeft + LOGO_PROBE_X;
      let next = pageTone;
      for (const el of surfaces) {
        const r = el.getBoundingClientRect();
        if (r.top <= line && r.bottom > line && r.left <= x && r.right > x) next = el.dataset.navTone ?? next;
      }
      if (next === tone) return;
      tone = next;
      header.dataset.tone = next;
    });
  }, [alwaysSolid, path]);

  // Açık menü: sayfa kilidi, odak tuzağı, Esc, masaüstüne geçince kapanma
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const btn = btnRef.current;
    const panel = panelRef.current;
    const lenis = getLenis();
    lenis?.stop();
    html.style.overflow = "hidden";
    returnFocus.current = true;

    // İlk bağlantıya odak (panel görünür olduktan sonra)
    const first = panel?.querySelector<HTMLElement>(FOCUSABLE);
    const raf = requestAnimationFrame(() => first?.focus({ preventScroll: true }));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); setOpen(false); return; }
      const capsule = capsuleRef.current;
      if (e.key !== "Tab" || !capsule || !panel) return;
      // Döngü: kapsülde görünenler (göz, Yaz, menü düğmesi) + panel
      const visible = (el: HTMLElement) => el.offsetParent !== null;
      const items = [...capsule.querySelectorAll<HTMLElement>(FOCUSABLE), ...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(visible);
      const i = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i === items.length - 1 || i < 0 ? 0 : i + 1);
      e.preventDefault();
      items[next].focus();
    };
    const mq = window.matchMedia(DESKTOP);
    const onMq = () => { if (mq.matches) { returnFocus.current = false; setOpen(false); } };
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
      html.style.overflow = "";
      lenis?.start();
      if (returnFocus.current) btn?.focus({ preventScroll: true });
    };
  }, [open]);

  // Kapsüldeki teklif butonu (yeni sekme): açıksa menüyü kapatır, odağı çekmez
  const closeQuiet = () => { returnFocus.current = false; setOpen(false); };

  // Paneldeki bağlantı: menü kapanır, sonra bölüme kayar (anasayfada); başka sayfaya gidenler normal gider
  const onPanelLink = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    returnFocus.current = false;
    if (!href.startsWith("#") || base) { setOpen(false); return; }
    e.preventDefault();
    e.stopPropagation(); // Lenis'in kendi bağlantı dinleyicisi durmuşken çalışmasın
    document.documentElement.style.overflow = "";
    const lenis = getLenis();
    lenis?.start();
    setOpen(false);
    const el = document.querySelector<HTMLElement>(href);
    const target = el ?? 0; // "#top" gibi karşılığı olmayan çapa: sayfa başı
    if (lenis) lenis.scrollTo(target, { offset: 0 });
    else if (el) el.scrollIntoView();
    else window.scrollTo(0, 0);
    history.replaceState(null, "", href);
  };

  const current = (href: string) => (href === path ? ("page" as const) : undefined);
  const to = (href: string) => (href.startsWith("#") ? base + href : href);

  return (
    <header
      ref={headerRef}
      className={s.nav}
      data-solid={alwaysSolid ? "true" : "false"}
      data-open={open}
    >
      {/* Sol üst logo (K-44): her sayfada, sabit; geniş masaüstünde görünür */}
      <a ref={logoRef} href={base || nav.homeHref} className={s.logo} aria-label={brand.homeAria}>
        <Eye className={s.logoEye} innerClass={s.logoInner} />
        <span>{brand.name}</span>
      </a>
      <nav ref={capsuleRef} className={s.capsule} aria-label={nav.aria}>
        <a href={base || nav.homeHref} className={s.home} aria-label={brand.name}
          onClick={open ? (e) => onPanelLink(e, base || nav.homeHref) : undefined}
        >
          <Eye className={s.eye} innerClass={s.eyeInner} />
        </a>
        <span className={s.rule} aria-hidden="true" />
        <ul className={s.links}>
          {nav.links.map((l) => (
            <li key={l.href}><a href={to(l.href)} aria-current={current(l.href)}>{l.label}</a></li>
          ))}
        </ul>
        <a className={s.cta} href={whatsappLink(brand.ctaMessage)} target="_blank" rel="noopener" aria-label={brand.ctaAria}>
          {brand.cta}
        </a>
        <a
          className={s.short}
          href={whatsappLink(brand.ctaMessage)}
          target="_blank"
          rel="noopener"
          aria-label={brand.ctaAria}
          onClick={closeQuiet}
        >
          <WhatsAppIcon className={s.waIcon} />
          <span>{nav.shortCta}</span>
        </a>
        <button
          ref={btnRef}
          type="button"
          className={s.menuBtn}
          aria-expanded={open}
          aria-controls="menu-panel"
          aria-label={open ? nav.close : nav.open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className={s.bar} aria-hidden="true" />
          <span className={s.bar} aria-hidden="true" />
        </button>
      </nav>

      <div
        ref={panelRef}
        id="menu-panel"
        className={s.panel}
        data-open={open}
        inert={!open}
        role="dialog"
        aria-modal="true"
        aria-label={nav.panelAria}
      >
        <ul className={s.panelLinks}>
          {nav.links.map((l, i) => (
            <li key={l.href} style={{ ["--i" as string]: i }}>
              <a href={to(l.href)} aria-current={current(l.href)} onClick={(e) => onPanelLink(e, l.href)}>
                <span className={s.line}><span>{l.label}</span></span>
              </a>
            </li>
          ))}
        </ul>
        <div className={s.panelFoot}>
          <a className={s.contact} href={`tel:+${contact.phoneIntl}`}>{contact.phoneDisplay}</a>
          <a className={s.contact} href={`mailto:${contact.email}`}>{contact.email}</a>
          <a className={s.panelCta} href={whatsappLink(brand.ctaMessage)} target="_blank" rel="noopener" aria-label={brand.ctaAria}>
            <WhatsAppIcon className={s.waIcon} />
            <span>{brand.cta}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
