"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { services } from "@/content/site";
import { clamp, prefersReducedMotion, smooth, subscribe } from "@/lib/ticker";
import s from "./Services.module.css";

/*
 * Hizmetler (K-12, K-13). Yuvarlak köşeli büyük kart, içinde sisli tepeler: başlık gökyüzünde,
 * kartlar sisli ortada. Üst üste binmiş üç kart (etkin önde, komşular arkada ve eğik), açıklama, sekmeler.
 * Bütün kartlar aynı anda DOM'da; konumu (etkin olana uzaklığı) data-slot ile CSS'ten gelir,
 * sekme değişince transform geçişiyle kayarlar. Mobilde kartlar parmakla kaydırılır.
 * Kamera sahnesinin son 100svh'ında kart onun üstüne biner (K-14): bölüm zemini şeffaf, kart
 * yanlardan içeride ve daha yuvarlak köşeyle girer, ekranı kapladığında normal çerçeveye açılır
 * (clip-path: inset(… round …); genişlik değişmez). Navbar kartın üst kenarını izler (data-nav-edge).
 */

const items = services.items;
const n = items.length;

/** Etkin karta göre konum: -3 … 2 (6 hizmet). Görünenler -1, 0, 1. */
function slotOf(i: number, active: number) {
  let d = (((i - active) % n) + n) % n;
  if (d >= n / 2) d -= n;
  return d;
}

const SWIPE = 40; // px

/** Kartın girişteki daralması: yan boşluk (ekran genişliğinin oranı, px sınırlı) ve köşe çarpanı */
const ENTRY_INSET = 0.085;
const ENTRY_INSET_MIN = 18;
const ENTRY_INSET_MAX = 132;
const ENTRY_RADIUS = 2.4;

export default function Services() {
  const [active, setActive] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const userMoved = useRef(false);
  const swiped = useRef(false); // kaydırmanın ardından gelen tıklamayı yut

  const go = (i: number) => {
    userMoved.current = true;
    setActive(((i % n) + n) % n);
  };

  // Etkin sekmenin arkasındaki koyu hap: konum ve genişlik ölçülür
  useLayoutEffect(() => {
    const list = listRef.current;
    const pill = indicatorRef.current;
    const scroller = tabsRef.current;
    if (!list || !pill || !scroller) return;
    const place = () => {
      const btn = list.children[active + 1] as HTMLElement | undefined; // 0: gösterge
      if (!btn) return;
      pill.style.width = `${btn.offsetWidth}px`;
      pill.style.transform = `translate3d(${btn.offsetLeft}px, 0, 0)`;
    };
    place();
    // Dar ekranda sekme çubuğu yatay kayar: etkin sekme ortaya gelsin (sayfa kaymaz)
    if (userMoved.current && scroller.scrollWidth > scroller.clientWidth) {
      const btn = list.children[active + 1] as HTMLElement;
      scroller.scrollTo({ left: btn.offsetLeft - (scroller.clientWidth - btn.offsetWidth) / 2, behavior: "smooth" });
    }
    const ro = new ResizeObserver(place);
    ro.observe(list);
    document.fonts?.ready.then(place);
    return () => ro.disconnect();
  }, [active]);

  // Giriş: kart yükseldikçe yanlardan açılır, köşeleri normale döner. Tek ticker döngüsünden,
  // yalnızca değer değişince yazar. Hareketi azalt: kart olduğu gibi gelir.
  useEffect(() => {
    const section = sectionRef.current;
    const card = cardRef.current;
    if (!section || !card || prefersReducedMotion()) return;
    let inset = 0;
    let radius = 0;
    const measure = () => {
      inset = clamp(window.innerWidth * ENTRY_INSET, ENTRY_INSET_MIN, ENTRY_INSET_MAX);
      radius = parseFloat(getComputedStyle(card).borderTopLeftRadius) || 0;
    };
    measure();
    window.addEventListener("resize", measure);
    let last = "";
    const unsub = subscribe(() => {
      const vh = window.innerHeight;
      const top = section.getBoundingClientRect().top;
      if (top > vh * 1.5 && last) return; // henüz uzakta
      const e = smooth((vh - top) / vh); // 0: alt kenarda, 1: ekranı kapladı
      const value = e >= 1
        ? ""
        : `inset(0 ${(inset * (1 - e)).toFixed(1)}px round ${(radius * (ENTRY_RADIUS - (ENTRY_RADIUS - 1) * e)).toFixed(1)}px)`;
      const key = value || "none";
      if (key === last) return;
      last = key;
      card.style.clipPath = value;
    });
    return () => {
      unsub();
      window.removeEventListener("resize", measure);
      card.style.clipPath = "";
    };
  }, []);

  // Gösterge ilk ölçümden sonra kaysın (ilk yerleşimde kaymasın)
  useEffect(() => {
    const id = requestAnimationFrame(() => indicatorRef.current?.setAttribute("data-ready", ""));
    return () => cancelAnimationFrame(id);
  }, []);

  // Sekmeler: ok tuşları, Home, End
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: n - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const next = ((keys[e.key] % n) + n) % n;
    go(next);
    (listRef.current?.children[next + 1] as HTMLElement | undefined)?.focus();
  };

  // Parmakla kaydırma: yatay sürükleme kartları izler, eşik aşılırsa komşuya geçer
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    swiped.current = false;
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const stack = stackRef.current;
    if (!d || !stack || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) < Math.abs(e.clientY - d.y)) return;
    stack.dataset.dragging = "";
    stack.style.setProperty("--drag", `${dx * 0.4}px`);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const stack = stackRef.current;
    drag.current = null;
    if (!d || !stack) return;
    delete stack.dataset.dragging;
    stack.style.setProperty("--drag", "0px");
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(e.clientY - d.y)) {
      swiped.current = true;
      go(active + (dx < 0 ? 1 : -1));
    }
  };
  const onCancel = () => {
    drag.current = null;
    const stack = stackRef.current;
    if (!stack) return;
    delete stack.dataset.dragging;
    stack.style.setProperty("--drag", "0px");
  };

  const item = items[active];

  return (
    <section ref={sectionRef} id={services.id} className={s.section} aria-labelledby="hizmetler-title">
      <div ref={cardRef} className={s.card} data-nav-edge="">
        <div className={s.bg} aria-hidden="true">
          {/* Dikey ekranda görsel yüksekliğe göre kaplar: genişliği ≈ 1,5 × yükseklik */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={services.background.src}
            srcSet={services.background.srcSet.map((b) => `${b.src} ${b.w}w`).join(", ")}
            sizes="(max-aspect-ratio: 3/2) 150vh, 100vw"
            width={services.background.width}
            height={services.background.height}
            alt=""
            loading="lazy"
            decoding="async"
          />
        </div>

        <div className={s.body}>
          <p className={s.label}>{services.label}</p>
          <h2 id="hizmetler-title" className={s.title} aria-label={services.title.join(" ")}>
            {services.title.map((line) => (
              <span key={line} aria-hidden="true">{line}</span>
            ))}
          </h2>

          <div
            ref={stackRef}
            className={s.stack}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onCancel}
          >
            {items.map((it, i) => {
              const slot = slotOf(i, active);
              const side = slot === -1 || slot === 1;
              return (
                <figure
                  key={it.title}
                  className={s.photo}
                  data-slot={slot}
                  aria-hidden={slot !== 0}
                  onClick={side ? () => { if (!swiped.current) go(active + slot); } : undefined}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={it.image.src}
                    srcSet={`${it.image.small} 400w, ${it.image.src} 720w`}
                    sizes="(max-width: 860px) 60vw, 320px"
                    width={720}
                    height={900}
                    alt={slot === 0 ? it.image.alt : ""}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                </figure>
              );
            })}
          </div>

          <p
            key={active}
            id="hizmet-panel"
            role="tabpanel"
            aria-labelledby={`hizmet-tab-${active}`}
            className={s.desc}
          >
            {item.text}
          </p>
        </div>

        <div ref={tabsRef} className={s.tabs}>
          <div ref={listRef} role="tablist" aria-label={services.tabsAria} className={s.list} onKeyDown={onTabKey}>
            <span ref={indicatorRef} className={s.indicator} aria-hidden="true" />
            {items.map((it, i) => (
              <button
                key={it.title}
                id={`hizmet-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls="hizmet-panel"
                aria-label={it.title}
                tabIndex={i === active ? 0 : -1}
                className={s.tab}
                onClick={() => go(i)}
              >
                {it.tab}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
