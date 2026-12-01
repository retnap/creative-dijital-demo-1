# 11 — Geliştirme Kuralları

## Genel

- Basit tut; zekice kod yerine okunur kod.
- Yeni bağımlılık eklemeden önce sor. Şu an üretim bağımlılıkları: next, react, react-dom, lenis, three (yalnızca yorumlar sahnesi, K-18). Fontlar paket değil, `src/fonts/` içinde (K-20).
- Ölü kod, kullanılmayan CSS sınıfı, `console.log` bırakılmaz.

## TypeScript

- `strict` açık. `any` kullanılmaz; gerekiyorsa `unknown` + daraltma.
- Bileşen props'ları tip olarak tanımlanır. İçerik tipleri `site.ts`'teki `as const` ile türetilir.
- `npm run lint` hatasız olmadan commit yapılmaz.

## React

- Bölüm bileşenleri `"use client"`; `page.tsx`/`layout.tsx` sunucu bileşeni kalır.
- Her karede değişen değerler için state kullanılmaz; ref + doğrudan `style` güncellemesi (React'i her karede render etme).
- `useEffect` içinde başlatılan her şey (observer, dinleyici, rAF, interval, WebGL) dönüş fonksiyonunda temizlenir. Strict Mode'da iki kez çalışmaya dayanıklı olmalı.
- Liste elemanlarında `key` doğrudan verilir, spread ile verilmez (`<rect key={k} {...p} />`).
- Render sırasında `Math.random()`, `Date.now()` yok (hidrasyon uyumsuzluğu).

## CSS

- Bileşen stilleri `*.module.css`; genel değişkenler ve yardımcı sınıflar (`.swap`, `.frame`, `.kicker`, `.btn-accent`, `.sr-only`) `globals.css` içinde.
- Renk, font ve süre için CSS değişkenleri kullanılır; sabit hex değeri yalnızca `globals.css` ve WebGL dokularında.
- Durumlar `data-*` özniteliğiyle (`data-open`, `data-phase`), sınıf birleştirme yerine.
- Mobil kurallar her modülün sonunda tek `@media (max-width: 860px)` bloğunda.

## Adlandırma

- Bileşen ve dosya: PascalCase (`CtaBand.tsx`); yardımcı modül: camelCase (`letterScene.ts`)
- Değişken ve fonksiyon: camelCase; sabitler: UPPER_SNAKE (`FLY_END`)
- Kod yorumları Türkçe, kısa, "neden" anlatır

## Git

- Küçük, anlamlı commit'ler; mesaj Türkçe ve emir kipinde ("Hizmet kartlarına sticky düzen ekle").
- `node_modules/`, `.next/`, `out/`, `.env*` repoya girmez.
- Push'tan önce `npm run lint && npm run build`.

## Erişilebilirlik ve SEO

Her yeni bölümde `07_Responsive.md` ve `10_SEO.md` kuralları uygulanır.
