# Creative Dijital İstanbul — Web Sitesi v2

Next.js 16 + React 19 + TypeScript, statik çıktı. Açılış: kaydırdıkça birleşen sinema kamerası (3 kare).

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint     # tip kontrolü
npm run build    # out/ klasörüne statik site
npm start        # out/ klasörünü yerelde sun
```

Yayın: `out/` içeriği (gizli `.htaccess` dahil) Hostinger'da `public_html` içine.

## Vercel'e yükleme

1. Vercel'de **Add New → Project** ile bu GitHub reposunu içe aktar.
2. Framework: **Next.js** (otomatik algılanır). Build komutu `npm run build`; çıktı klasörünü elle girme, `output: "export"` ile Vercel `out/` klasörünü kendisi sunar.
3. Ortam değişkeni gerekmez.
4. Güvenlik başlıkları (CSP, HSTS, X-Frame-Options vb.) ve `/media/` önbelleği `vercel.json` içinde; `.htaccess` Vercel'de çalışmaz, yalnızca Hostinger içindir. HTTPS yönlendirmesi ve 404 sayfası Vercel'de kendiliğinden çalışır.
5. Alan adı: **Settings → Domains** bölümünden `creativedijital.istanbul` eklenir.

Başlıkları değiştirirken `public/.htaccess` ve `vercel.json` birlikte güncellenir.

Claude Code ile çalışırken önce `CLAUDE.md` okunur. Dokümanlar `docs/` içinde.
