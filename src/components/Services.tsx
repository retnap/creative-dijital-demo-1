"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { services } from "@/content/site";
import { useCoverEntry, useRecede } from "@/lib/cover";
import { useInView } from "@/lib/useInView";
import { SELECT_SERVICE } from "@/lib/select";
import s from "./Services.module.css";

/*
 * Hizmetler (K-12, K-13). Yuvarlak köşeli büyük kart, içinde sisli tepeler: başlık gökyüzünde,
 * kartlar sisli ortada. Üst üste binmiş üç kart (etkin önde, komşular arkada ve eğik), açıklama, sekmeler.
 * Bütün kartlar aynı anda DOM'da; konumu (etkin olana uzaklığı) data-slot ile CSS'ten gelir,
 * sekme değişince transform geçişiyle kayarlar. Mobilde kartlar parmakla kaydırılır.
 * Kamera sahnesinin son 100svh'ında kart onun üstüne biner (K-14): bölüm zemini şeffaf, kart
 * yanlardan içeride ve daha yuvarlak köşeyle girer, ekranı kapladığında normal çerçeveye açılır
 * (clip-path: inset(… round …); genişlik değişmez). Navbar kartın üst kenarını izler (data-nav-edge).
 * Hakkımızda gelirken kart yapışık kalır ve geri çekilir (K-15). Her iki geçiş de lib/cover.ts'ten.
 */

const items = services.items;
const n = items.length;

/** Etkin karta göre konum: -4 … 3 (8 hizmet, K-39). Görünenler -1, 0, 1. */
function slotOf(i: number, active: number) {
  let d = (((i - active) % n) + n) % n;
  if (d >= n / 2) d -= n;
  return d;
}

const SWIPE = 40; // px

export default function Services() {
  const [active, setActive] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  // Görseller bölüm bir ekran kala yüklenir: tarayıcının tembel yükleme eşiği açılışta indirip
  // LCP ile yarıştırıyordu (K-20)
  const near = useInView(sectionRef, { rootMargin: "100% 0px" });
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

  // Giriş: kart kamera sahnesinin üstüne biner; çıkış: Hakkımızda gelirken yapışık kalıp geri çekilir
  useCoverEntry(sectionRef, cardRef);
  useRecede(sectionRef, cardRef);

  // Footer'daki hizmet bağlantısı: sayfa bölüme kayarken o hizmetin sekmesi seçilir (K-22)
  useEffect(() => {
    const on = (e: Event) => {
      const i = (e as CustomEvent<number>).detail;
      if (Number.isInteger(i)) setActive(((i % n) + n) % n);
    };
    window.addEventListener(SELECT_SERVICE, on);
    return () => window.removeEventListener(SELECT_SERVICE, on);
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
      <div ref={cardRef} className={s.card} data-nav-edge="" data-nav-tone="light">
        <div className={s.bg} aria-hidden="true">
          {/* Dikey ekranda görsel yüksekliğe göre kaplar: genişliği ≈ 1,5 × yükseklik */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={near ? services.background.src : undefined}
            srcSet={near ? services.background.srcSet.map((b) => `${b.src} ${b.w}w`).join(", ") : undefined}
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
                    src={near ? it.image.src : undefined}
                    srcSet={near ? `${it.image.small} 400w, ${it.image.src} 720w` : undefined}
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
