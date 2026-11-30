# 05 — Güvenlik

Site tamamen statik: sunucu tarafı kod, veritabanı ve sunucuya giden form yok. Saldırı yüzeyi çok küçük; yine de her zamanki önlemler uygulanır.

## İlkeler

- Varsayılan olarak güvenli; en az bilgi açığa çıkar.
- Repoda **hiçbir sır olmaz** (FTP/hosting şifresi, token, API anahtarı). `.env*` dosyaları `.gitignore` içinde ve Claude Code tarafından okunmaz.
- Üçüncü taraf script yüklenmez. Fontlar ve kod kendi alan adımızdan sunulur.
- Dış kaynak yok: bütün görsel, video ve fontlar kendi sunucumuzdan.

## HTTPS

Hostinger'da SSL açık. `.htaccess` HTTP isteklerini HTTPS'e 301 ile yönlendirir. `www` ↔ çıplak alan adı yönlendirmesi yayına alırken eklenecek (karar: K-08, açık).

## Güvenlik başlıkları (`public/.htaccess`)

```
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
Cross-Origin-Opener-Policy: same-origin
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self'; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests
```

### Bilinen eksik: `'unsafe-inline'`

Next.js statik çıktısı sayfaya satır içi `<script>` (hidrasyon verisi) ve React satır içi `style` yazıyor. Bu yüzden CSP şu an `'unsafe-inline'` içeriyor. Sunucu olmadığı için nonce kullanılamaz.
**Yapılacak (K-10, açık):** build sonrasında `out/index.html` içindeki satır içi scriptlerin sha256 hash'lerini hesaplayıp `out/.htaccess` CSP satırına yazan küçük bir betik (`scripts/csp-hash.mjs`), `script-src`'den `'unsafe-inline'` kaldırılır. Simge projesindeki `entegrasyonlar/csp.mjs` yaklaşımının aynısı.

## İletişim formu

- Veri sunucuya gitmez; ad ve telefon tarayıcıda doğrulanır (ad ≥ 2 karakter, telefon ≥ 10 rakam, uzunluk sınırları, rakam dışı karakterler temizlenir) ve WhatsApp hazır mesajına eklenir.
- Mesaj `window.open(..., "noopener,noreferrer")` ile açılır.
- Hiçbir kişisel veri saklanmaz, çerez yazılmaz.

## Diğer

- Dizin listeleme kapalı (`Options -Indexes`), özel 404.
- Yapılacak: gizli dosyalara erişim engeli (`.git`, `.env`, `*.md`) için `<FilesMatch>` kuralı; `ServerSignature Off`.
- Dış linkler `target="_blank"` ise `rel="noopener noreferrer"`.
- Sunucuya yalnızca `out/` içeriği yüklenir; `src/`, `docs/`, `node_modules/` asla yüklenmez.
- Bağımlılıklar az tutulur. Teslimden önce `npm audit --omit=dev`.
- Yayından sonra securityheaders.com ile test (hedef: A; `'unsafe-inline'` kalkınca A+).

## KVKK

- Site şu an kişisel veri toplamıyor (form verisi sunucuya gitmiyor, çerez ve analitik yok). Bu yüzden çerez bandı gerekmiyor.
- Footer'da KVKK, Gizlilik ve Çerezler bağlantıları var ama sayfaları yok (K-11, açık). En azından kısa bir aydınlatma metni yayından önce eklenmeli.
- İleride analitik, piksel (Meta, Google) ya da sunucuya giden form eklenirse aydınlatma metni ve çerez onayı **zorunlu** olur. Bu bir kapsam değişikliğidir.
