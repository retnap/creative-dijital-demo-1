// Sitenin bütün metinleri, iletişim bilgileri ve medya adresleri burada.
// İçerik değişikliği için yalnızca bu dosyayı düzenleyin. Bileşenlerde sabit metin olmaz.

export const contact = {
  email: "info@creativedijital.istanbul",
  phoneDisplay: "0530 047 68 95",
  phoneIntl: "905300476895",
  address: "Nişantaşı, İstanbul",
  cities: "İstanbul · Aydın",
  // Açık adresler (footer). İstanbul'un tam adresi teyit edilecek, şimdilik semt (K-36). Aydın'ın açık adresi henüz yok:
  // line boş kalır, yalnızca şehir yazılır (docs/04_Icerik.md).
  offices: [
    { city: "İstanbul", line: "Nişantaşı" },
    { city: "Aydın", line: "" },
  ],
  // Sosyal medya: gerçek adres yokken "#" kalır ve footer'da ikon gösterilmez (K-22)
  instagram: "#",
  linkedin: "#",
};

export const whatsappLink = (text?: string) =>
  `https://wa.me/${contact.phoneIntl}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

// Kamera sahnesi. Kaynak video kaynak/kamera-v2/ içinde; siteye WebP kareler konur.
export const camera = {
  // Veo birleşme videosundan kare dizisi (K-33, docs/13_KameraDizisi.md).
  // 001 = parçalanmış, son kare = birleşik. Sahnede ters oynar: birleşikten parçalanmışa (K-11).
  // Ekran ≤ 860 px ise mobil set. Kare sayıları yalnızca burada; kod count'u okur.
  sequence: {
    desktop: { dir: "/media/kamera-dizi-v2/masaustu/", count: 49, width: 1600, height: 900 },
    // Mobil 1280 px (K-35): dikey mobilde kare ~2,3 kat büyütülüyor (K-34), 960 px retina ekranda yumuşaktı
    mobile: { dir: "/media/kamera-dizi-v2/mobil-1280/", count: 37, width: 1280, height: 720 },
    mobileQuery: "(max-width: 860px)",
  },
  // Dikey mobil kadraj (K-34): kaydırdıkça birleşik odak kutusundan parçalanmış kutuya yumuşak geçiş.
  // Kutular karenin oranı (0–1), kamera sınırlarına her yanda ~%4 pay eklenmiş (mobil 037 ve 001'de ölçüldü).
  // fill: kutunun kapladığı ekran genişliği. band: birleşik kutunun alt kenarı (ekran yüksekliği oranı).
  // navSpace: üstteki menünün payı (px); kutu bunun altında kalır.
  zoom: {
    query: "(max-width: 860px) and (max-aspect-ratio: 1/1)",
    joined: { x: [0.3, 0.705], y: [0.28, 0.69] },
    split: { x: [0.17, 0.84], y: [0.29, 0.7] },
    fill: 0.92,
    band: 0.4,
    navSpace: 76,
  },
  // Açılışta canvas'tan önce görünen net görsel: videonun son karesi, dizinin son karesiyle aynı kadraj
  still: { desktop: "/media/kamera-v2/acilis-1920.webp", mobile: "/media/kamera-v2/acilis-1280.webp", width: 1920, height: 1080, mobileWidth: 1280, mobileHeight: 720 },
  alt: "Karanlık bir film setinde, lensi, kafesi, monitörü ve bataryası takılı birleşik bir sinema kamerası",

  // Kaydırma üç eşit aşamaya bölünür; her aşamada başlık ve açıklama değişir (K-13).
  // Yalnızca ilk başlık h1, diğerleri p. Hareketi azalt modunda üçü alt alta.
  // 1. aşama patrondan (aynen); 2. ve 3. aşama 360° dijital ajans konumlandırmasıyla, "siz" diliyle (K-37).
  // 3. aşama "Teklif al" butonuyla biter (quote).
  steps: [
    {
      title: "Dijital Dünyada Markanıza Yön Veriyoruz",
      text: "Strateji, kreatif üretim, teknoloji ve dijital pazarlamayı tek çatı altında buluşturan 360° dijital ajans.",
    },
    {
      title: "Her parça ayrı bir uzmanlık.",
      text: "Kimlikten reklama, webden yapay zekâya: sekiz alanda sizin için ayrı bir uzman.",
    },
    {
      title: "Sıra sizin markanızda.",
      text: "Hedeflerinizi bize anlatın; markanıza özel stratejiyi ve teklifimizi hazırlayalım.",
      cta: true,
    },
  ],
} as const;

/** Dizideki n. karenin adresi (1'den başlar): 001.webp … */
export const frameSrc = (set: { dir: string }, n: number) => `${set.dir}${String(n).padStart(3, "0")}.webp`;

// Anasayfa başlığı ve açıklaması (layout.tsx). Ziyaretçiye görünen ad "Creative Dijital Ajans" (K-36);
// konum SEO için başlıkta ve açıklamada kalır. Alan adı ve kanonik adresler değişmedi.
export const site = {
  title: "Creative Dijital Ajans | İstanbul ve Aydın'da 360° dijital ajans",
  description:
    "Creative Dijital Ajans: İstanbul ve Aydın'da 360° dijital ajans. Kurumsal kimlik, sosyal medya yönetimi, Meta ve Google reklamları, web tasarım ve SEO, e-ticaret, fotoğraf ve video prodüksiyon.",
};

// Teklif çağrısı (K-37, K-38): bütün "Teklif al" butonları WhatsApp'ı bu mesajla açar.
// Paket sayfalarında paket adı eklenir.
export const quote = {
  label: "Teklif al",
  aria: "Teklif al: WhatsApp'ta açılır",
  message: "Merhaba, teklif almak istiyorum.",
  packageMessage: (name: string) => `Merhaba, ${name} paketi için teklif almak istiyorum.`,
  packageAria: (name: string) => `Teklif al: ${name} paketi, WhatsApp'ta açılır`,
};

export const brand = {
  wordmark: "creative",
  name: "Creative Dijital Ajans",
  // Sol üst logo bağlantısı (Navbar.tsx, K-44)
  homeAria: "Creative Dijital Ajans — anasayfa",
  // Menü, Hakkımızda ve footer butonları: "Teklif al", WhatsApp'ı teklif mesajıyla açar (K-38)
  cta: quote.label,
  ctaAria: quote.aria,
  ctaMessage: quote.message,
};

// Sabit üst menü (Navbar.tsx). solidFrom: bu bölüme gelince kapsül beyaza döner (K-12).
export const nav = {
  aria: "Ana menü",
  homeHref: "#top",
  solidFrom: "hizmetler",
  // Sıra (K-38): Hizmetler · Hizmet Paketleri · Referanslar · Stüdyo · Hakkımızda · [Teklif al].
  // Referanslar kendi sayfasına gider (K-45).
  // "İşler" portfolyo bölümü yapılınca geri gelecek (K-25): { label: "İşler", href: "#isler" },
  // "#" ile başlayanlar anasayfa bölümleri, başka sayfada "/" eklenir. Mobil tam ekran menü aynı listeyi kullanır.
  links: [
    { label: "Hizmetler", href: "#hizmetler" },
    { label: "Hizmet Paketleri", href: "#urunler" },
    { label: "Referanslar", href: "/referanslar/" },
    { label: "Stüdyo", href: "/studyo/" },
    { label: "Hakkımızda", href: "/hakkimizda/" },
  ],
  open: "Menüyü aç",
  close: "Menüyü kapat",
  panelAria: "Menü",
  // Mobil kapsüldeki kısa teklif butonu (WhatsApp ikonu + yazı); erişilebilir adı brand.ctaAria
  shortCta: quote.label,
};

// Hizmetler bölümü (Services.tsx, K-12).
// Kart görselleri GEÇİCİ: Pexels lisanslı fotoğraflar, gerçek iş örnekleriyle değiştirilecek (docs/04_Icerik.md).
export const services = {
  id: "hizmetler",
  label: "Hizmetler",
  title: ["Fikirden yayına", "aynı ekip."],
  tabsAria: "Hizmetler",
  // Arka plan: Pexels, suju (29256713), docs/04_Icerik.md. Ekrana göre srcset'ten seçilir (K-13).
  background: {
    src: "/media/hizmetler/hizmetler-bg-1600.webp",
    srcSet: [
      { src: "/media/hizmetler/hizmetler-bg-960.webp", w: 960 },
      { src: "/media/hizmetler/hizmetler-bg-1600.webp", w: 1600 },
      { src: "/media/hizmetler/hizmetler-bg-2400.webp", w: 2400 },
    ],
    width: 2400,
    height: 1601,
  },
  intro:
    "İstanbul ve Aydın'dan; yerel işletmelerden kurumsal markalara kadar, markaları tek tek hizmetlerle değil, birbirine bağlı bir sistemle büyütüyoruz.",
  // 8 hizmet (K-39): başlık ve metinler patrondan, kelimesi değiştirilmeden ("hikâye" şapkasız yazıldı,
  // docs/04_Icerik.md). tab: sekme çubuğundaki kısa ad.
  items: [
    {
      title: "Marka Kimliği", tab: "Marka Kimliği", shape: "bars",
      text: "Markanızın karakterini, değerlerini ve vizyonunu özgün bir görsel kimliğe dönüştürüyoruz. Logo tasarımından marka iletişim diline kadar tüm temas noktalarında güçlü ve tutarlı bir marka algısı oluşturuyoruz.",
      image: { src: "/media/hizmetler/kurumsal-kimlik.webp", small: "/media/hizmetler/kurumsal-kimlik-400.webp", alt: "Gri zeminde renk örnekleri, not kartları ve marka stratejisi panosu" },
    },
    {
      title: "Sosyal Medya Yönetimi", tab: "Sosyal Medya", shape: "triangle",
      text: "Markanıza özel içerik stratejileri, kreatif tasarımlar ve özgün video içerikleri üretiyoruz. Dijital görünürlüğünüzü güçlendiriyor, hedef kitlenizle sürdürülebilir bir iletişim kuruyoruz.",
      image: { src: "/media/hizmetler/sosyal-medya.webp", small: "/media/hizmetler/sosyal-medya-400.webp", alt: "Sabitleyicideki telefonla kendini çeken bir içerik üreticisi" },
    },
    {
      title: "Dijital Reklam Yönetimi", tab: "Dijital Reklam", shape: "circle",
      text: "Meta Ads ve Google Ads kampanyalarını veri odaklı stratejilerle yönetiyoruz. Reklam bütçenizi marka bilinirliği, potansiyel müşteri kazanımı ve satış hedefleriniz doğrultusunda optimize ediyoruz.",
      image: { src: "/media/hizmetler/reklam.webp", small: "/media/hizmetler/reklam-400.webp", alt: "Masa başında telefonda sosyal medya akışına bakan biri" },
    },
    {
      title: "Web & SEO", tab: "Web & SEO", shape: "square",
      text: "Markanızın kimliğini yansıtan, kullanıcı deneyimi odaklı ve modern web siteleri tasarlıyoruz. SEO stratejileriyle arama motorlarındaki görünürlüğünüzü güçlendiriyoruz.",
      image: { src: "/media/hizmetler/web-tasarim.webp", small: "/media/hizmetler/web-tasarim-400.webp", alt: "Dizüstü bilgisayar ve grafik tabletle tasarım yapan biri" },
    },
    {
      title: "E-Ticaret", tab: "E-Ticaret", shape: "hex",
      text: "E-ticaret altyapıları, pazaryeri stratejileri, dijital mağaza yönetimi ve satış odaklı kampanyalarla markanızın dijital ticaret süreçlerini destekliyoruz.",
      image: { src: "/media/hizmetler/e-ticaret.webp", small: "/media/hizmetler/e-ticaret-400.webp", alt: "Kucağında gönderime hazır kargo kutuları taşıyan bir kadın" },
    },
    {
      title: "Prodüksiyon", tab: "Prodüksiyon", shape: "diamond",
      text: "Profesyonel stüdyo ve lokasyon çekimleri, marka tanıtım filmleri, ürün fotoğrafçılığı ve kreatif video prodüksiyonlarıyla markanızın hikayesini etkileyici görsel içeriklere dönüştürüyoruz.",
      image: { src: "/media/hizmetler/produksiyon.webp", small: "/media/hizmetler/produksiyon-400.webp", alt: "Çekim setinde monitöründe sahne görünen bir kamera" },
    },
    {
      title: "PR & Marka İletişimi", tab: "PR & İletişim", shape: "bars",
      text: "Stratejik iletişim, dijital PR ve iş birlikleriyle markanızın itibarını, bilinirliğini ve sektördeki konumunu güçlendiriyoruz.",
      image: { src: "/media/hizmetler/pr-iletisim.webp", small: "/media/hizmetler/pr-iletisim-400.webp", alt: "Toplantı salonunda, uzatılan mikrofonlara ve telefona konuşan takım elbiseli bir sözcü" },
    },
    {
      title: "Yapay Zekâ & Kreatif Üretim", tab: "Yapay Zekâ", shape: "triangle",
      text: "Yapay zekâ teknolojilerini kreatif bakış açımızla birleştirerek yenilikçi görsel tasarımlar, video içerikleri ve markaya özel dijital deneyimler geliştiriyoruz.",
      image: { src: "/media/hizmetler/yapay-zeka.webp", small: "/media/hizmetler/yapay-zeka-400.webp", alt: "Mor ışıkta, yüzeyinde kod satırları yansıyan cam kapsül biçimleri: yapay zekâ üzerine bir çizim" },
    },
  ],
};

// Çalışma adımları (K-41): patrondan, metinler aynen. Anasayfa (about.process) ve Hakkımızda (aboutPage.process).
const workSteps = [
      { title: "Keşif ve Analiz", text: "Markayı, sektörü, rakipleri ve hedef kitleyi analiz ediyoruz." },
      { title: "Strateji", text: "Markaya özel dijital iletişim ve pazarlama stratejisi oluşturuyoruz." },
      { title: "Kreatif Üretim", text: "İçerik metinlerini, tasarımları ve prodüksiyon çalışmalarını hazırlıyoruz." },
      { title: "Onay ve Yayın", text: "İçerikleri marka onayına sunuyor, etkileşim saatlerine göre yayınlıyoruz." },
      { title: "Analiz ve Optimizasyon", text: "Performans verilerini değerlendirerek stratejimizi geliştiriyoruz." },
    ];

// "Peki biz kimiz?" bölümü (About.tsx, K-15).
// Fotoğraflar GEÇİCİ: Pexels lisanslı çekimler, ajansın gerçek ekip fotoğraflarıyla değiştirilecek (docs/04_Icerik.md).
export const about = {
  id: "hakkimizda",
  title: "Peki biz kimiz?",
  paragraphs: [
    "Creative Dijital Ajans olarak İstanbul ve Aydın'da ekiplerimizle çalışıyoruz. Her markanın kendine ait bir hikayesi olduğuna inanıyoruz; bizim işimiz o hikayeyi doğru strateji ve doğru görüntüyle anlatmak.",
    "Marka kimliğinizden sosyal medyanıza, reklamlarınızdan web sitenize ve çekiminize kadar yanınızdayız. Başarıyı yalnızca rakamlarla değil, bıraktığımız etki ve kurduğumuz uzun soluklu ilişkilerle ölçüyoruz.",
  ],
  cta: quote.label,
  ctaAria: quote.aria,
  // Arka plan: Hizmetler'deki sisli manzaranın (Pexels 29256713) alt, çimenli kısmı; hafif bulanık.
  // Masaüstünde geniş kırpım, dar ekranda ağacın çevresi.
  background: {
    srcSet: [
      { src: "/media/hakkimizda/hakkimizda-bg-1200.webp", w: 1200 },
      { src: "/media/hakkimizda/hakkimizda-bg-2400.webp", w: 2400 },
    ],
    src: "/media/hakkimizda/hakkimizda-bg-2400.webp",
    width: 2400,
    height: 580,
    mobile: { src: "/media/hakkimizda/hakkimizda-bg-mobil.webp", width: 560, height: 580 },
  },
  photos: {
    back: {
      src: "/media/hakkimizda/ekip-800.webp",
      small: "/media/hakkimizda/ekip-480.webp",
      width: 800,
      height: 1000,
      alt: "Ahşap bir masanın çevresinde dizüstü bilgisayar ve tabletlerle çalışan bir ekip, yukarıdan",
    },
    front: {
      src: "/media/hakkimizda/set-640.webp",
      small: "/media/hakkimizda/set-400.webp",
      width: 640,
      height: 682,
      alt: "Işıklı bir çekim setinde, kamera karşısında klaket tutan bir ekip üyesi",
    },
  },
  // Alt band: rakam yok, çalışma adımları (K-15). 5 adım, metinler patrondan aynen (K-41); Hakkımızda sayfasıyla aynı
  process: {
    title: "Nasıl çalışıyoruz?",
    steps: workSteps,
  },
};

// Paket hizmet grupları (K-30)
export type GroupId = "strateji" | "icerik" | "produksiyon" | "reklam" | "raporlama";

export type Package = {
  num: string;
  name: string;
  slug: string;
  slogan: string;
  /** Çekim rozeti: anasayfa kartında ve detay sayfasında */
  shoot: string;
  /** Kimler için cümlesi; Premium'da yok, yerine highlight (K-40) */
  audience?: string;
  /** Vurgulu blok (Premium çekim günü, K-40): detay sayfasında büyük, Stüdyo sayfasına bağlantılı; kartta kısa hali */
  highlight?: { text: string; link: string; href: string };
  card: string[];
  /** Bu paketin üstüne kurulduğu paketin slug'ı */
  includes?: string;
  services: Record<GroupId, string[]>;
  empty: Partial<Record<GroupId, string>>;
  tone: "white" | "green" | "orange";
  href: string;
  image: { src: string; small: string; alt: string };
  meta: { title: string; description: string };
};

// Sıra: açılışta ilki ortada, ikincisi sağda, üçüncüsü solda.
// services: ajansın verdiği hizmet listesi, kelimesi değiştirilmeden; gruplama kullanıcı onaylı (K-30).
// Premium ve Dijital 360° burada yalnızca bir önceki pakete eklenenleri tutar (includes); sayfada ve
// karşılaştırmada her paketin tam içeriği gösterilir (fullServices, K-40).
// card: anasayfa kartında görünen 5 madde (services içinden, kullanıcı seçti).
// empty: bir grupta madde yoksa karşılaştırma tablosunda yazan kısa not.
const packages: Package[] = [
  {
    num: "01",
    name: "Starter",
    slug: "starter",
    slogan: "Profesyonel dijital başlangıç.",
    shoot: "Çekimsiz",
    audience: "Sosyal medyasını profesyonelce yönetmek isteyen, çekim ihtiyacı olmayan markalar için.",
    card: [
      "Marka, sektör ve rakip analizi",
      "Sosyal medya yönetimi",
      "Post, Story ve Reels üretimi",
      "Meta reklam yönetimi",
      "Performans analizi ve raporlama",
    ],
    services: {
      strateji: [
        "Marka, sektör ve rakip analizi",
        "Hedef kitle ve iletişim stratejisi",
        "Sosyal medya yönetimi",
        "Aylık içerik ve yayın takvimi",
      ],
      icerik: [
        "Kurumsal kimlik çalışmaları",
        "Profil tasarımı ve sayfa düzeni",
        "Post, Story ve Reels üretimi",
        "Reels kapak tasarımları",
        "Kreatif grafik tasarım",
        "Metin yazarlığı ve içerik editörlüğü",
        "Stok video ve görsel destekli içerikler",
        "Video kurgu, montaj ve altyazı",
        "Özel gün ve kampanya içerikleri",
      ],
      produksiyon: [],
      reklam: ["Meta reklam yönetimi", "Google İşletme Profili optimizasyonu"],
      raporlama: ["Performans analizi ve raporlama"],
    },
    empty: { produksiyon: "Çekimsiz" },
    tone: "white",
    href: "/paketler/starter/",
    image: { src: "/media/kamera-v2/parcali-800.webp", small: "/media/kamera-v2/parcali-480.webp", alt: "Karanlık bir film setinde havada dağınık duran sinema kamerası parçaları: lens, gövde, monitör, batarya" },
    meta: {
      title: "Starter Paketi — Creative Dijital Ajans",
      description:
        "Starter: çekimsiz sosyal medya paketi. Marka ve rakip analizi, içerik takvimi, Post, Story ve Reels üretimi, Meta reklam yönetimi ve aylık raporlama.",
    },
  },
  {
    num: "02",
    name: "Premium",
    slug: "premium",
    slogan: "Markanıza özel kreatif üretim.",
    shoot: "Ayda 1 gün profesyonel çekim",
    highlight: {
      text: "Ayda 1 gün, farklı konseptlerle hazırlanmış stüdyomuzda ya da kendi mekânınızda profesyonel çekim imkânı.",
      link: "Stüdyomuzu görün",
      href: "/studyo/",
    },
    card: [
      "Profesyonel fotoğraf ve video prodüksiyonu",
      "Stüdyo ve lokasyon çekimleri",
      "Motion grafik ve animasyon",
      "Google Ads reklam yönetimi",
      "Aylık strateji toplantıları",
    ],
    includes: "starter",
    services: {
      strateji: ["Kreatif konsept geliştirme", "Kişisel ve kurumsal marka konumlandırması"],
      icerik: [
        "Senaryo ve konuşma metinleri",
        "Motion grafik ve animasyon",
        "Reklama özel kreatif içerik üretimi",
      ],
      produksiyon: [
        "Profesyonel fotoğraf ve video prodüksiyonu",
        "Stüdyo ve lokasyon çekimleri",
        "Çekim planlaması ve sanat yönetimi",
        "Kamera önü yönlendirme",
        "Profesyonel ışık ve ses yönetimi",
        "İleri düzey post prodüksiyon",
        "Renk düzenleme ve ses tasarımı",
      ],
      reklam: ["Google Ads reklam yönetimi", "Dönüşüm optimizasyonu"],
      raporlama: ["Aylık strateji toplantıları"],
    },
    empty: {},
    tone: "green",
    href: "/paketler/premium/",
    image: { src: "/media/kamera-v2/yari-800.webp", small: "/media/kamera-v2/yari-480.webp", alt: "Karanlık bir film setinde parçaları birleşmeye başlamış bir sinema kamerası, monitör ve batarya henüz havada" },
    meta: {
      title: "Premium Paketi — Creative Dijital Ajans",
      description:
        "Premium: Starter'ın bütün hizmetlerine ek olarak ayda 1 gün stüdyoda ya da kendi mekânınızda profesyonel çekim, fotoğraf ve video prodüksiyonu, motion grafik ve Google Ads yönetimi.",
    },
  },
  {
    num: "03",
    name: "Dijital 360°",
    slug: "dijital-360",
    slogan: "Bütünsel marka ve büyüme yönetimi.",
    shoot: "Kapsamlı prodüksiyon",
    audience: "Bütün dijital süreçlerini tek ekibe devretmek isteyen kurumsal markalar için.",
    card: [
      "Yıllık marka ve pazarlama stratejisi",
      "Kurumsal tanıtım ve reklam filmleri",
      "YouTube ve LinkedIn yönetimi",
      "SEO ve organik görünürlük çalışmaları",
      "Influencer iş birlikleri",
    ],
    includes: "premium",
    services: {
      strateji: [
        "Yıllık marka ve pazarlama stratejisi",
        "Bütünleşik dijital iletişim yönetimi",
        "Çoklu platform yönetimi",
        "YouTube ve LinkedIn yönetimi",
        "Dijital PR ve itibar yönetimi",
      ],
      icerik: [],
      produksiyon: ["Kapsamlı prodüksiyon çalışmaları", "Kurumsal tanıtım ve reklam filmleri"],
      reklam: [
        "Performans pazarlaması",
        "Medya planlama ve bütçe yönetimi",
        "SEO ve organik görünürlük çalışmaları",
        "Web sitesi yönetimi ve güncellemeleri",
        "Influencer iş birlikleri",
        "Lansman ve kampanya yönetimi",
        "Yeniden pazarlama stratejileri",
        "Potansiyel müşteri kazanım çalışmaları",
      ],
      raporlama: ["Marka ve iletişim danışmanlığı", "Kapsamlı veri analizi ve raporlama"],
    },
    empty: {},
    tone: "orange",
    href: "/paketler/dijital-360/",
    image: { src: "/media/kamera-v2/birlesik-800.webp", small: "/media/kamera-v2/birlesik-480.webp", alt: "Karanlık bir film setinde, lensi, kafesi, monitörü ve bataryası takılı, tamamen birleşmiş bir sinema kamerası" },
    meta: {
      title: "Dijital 360° Paketi — Creative Dijital Ajans",
      description:
        "Dijital 360°: Premium'a ek olarak yıllık strateji, tanıtım ve reklam filmleri, YouTube ve LinkedIn, SEO, web sitesi yönetimi ve performans pazarlaması.",
    },
  },
];

/**
 * Paketin tam içeriği (K-40): üstüne kurulduğu paketlerin maddeleri önce, sonra kendi maddeleri; grup
 * sırası aynı, aynı madde iki kez yazılmaz. Paket sayfası ve karşılaştırma tablosu bunu kullanır.
 */
export function fullServices(pkg: Package): Record<GroupId, string[]> {
  const chain: Package[] = [];
  for (let p: Package | undefined = pkg; p; p = packages.find((x) => x.slug === p!.includes)) chain.unshift(p);
  const out = {} as Record<GroupId, string[]>;
  for (const g of Object.keys(pkg.services) as GroupId[]) {
    out[g] = [...new Set(chain.flatMap((p) => p.services[g]))];
  }
  return out;
}

// "Hizmet Paketleri" bölümü (eski adı Ürünlerimiz, K-38; id ve /paketler/ adresleri değişmedi) (Packages.tsx, K-16, K-17; paketler K-30). Fiyat ve uydurma rakam yok.
// Başlık seçenekleri (kesin seçim kullanıcıda): "Nereden başlayacağınızı seçin." ·
// "İlk adımdan yıl boyu yönetime." · "Markanız büyüdükçe paketiniz de büyür." ("siz" dili, K-37)
// Kart görselleri: kamera videosunun üç aşaması, aynı kadraj (kamera-v2, K-33): Starter parçalı,
// Premium yarı birleşik, Dijital 360° tam birleşik.
// tone: kart rengi (white #ffffff, green --forest, orange --orange-burnt #c4521a, K-18), Packages.module.css.
// href: paket detay sayfası (/paketler/[slug]/, K-30). detailsLive false olursa "Detayları gör" hiçbir yere gitmez.
export const products = {
  id: "urunler",
  label: "Hizmet Paketleri",
  title: "Nereden başlayacağınızı seçin.",
  intro: "Üç paket, aynı ekip. Bugünkü ihtiyacınıza uyanla başlayın, markanız büyüdükçe bir üst pakete geçin.",
  showAria: (name: string) => `${name} paketini öne getir`,
  details: "Detayları inceleyin",
  detailsAria: (name: string) => `Detayları inceleyin: ${name}`,
  detailsLive: true,
  // Arka plan: Pexels 3580629, jplenio (docs/04_Icerik.md). Ekrana göre srcset'ten seçilir;
  // üstüne sıcak koyu katman ve renk azaltma CSS'te (K-17).
  background: {
    src: "/media/urunler/gunbatimi-1600.webp",
    srcSet: [
      { src: "/media/urunler/gunbatimi-960.webp", w: 960 },
      { src: "/media/urunler/gunbatimi-1600.webp", w: 1600 },
      { src: "/media/urunler/gunbatimi-2400.webp", w: 2400 },
    ],
    width: 2400,
    height: 1350,
  },
  // Hizmet grupları (K-30): paket sayfalarında ve karşılaştırma tablosunda aynı sıra
  groups: [
    { id: "strateji", title: "Strateji ve planlama" },
    { id: "icerik", title: "İçerik ve tasarım" },
    { id: "produksiyon", title: "Prodüksiyon" },
    { id: "reklam", title: "Dijital reklam, web ve performans" },
    { id: "raporlama", title: "Raporlama ve danışmanlık" },
  ] as { id: GroupId; title: string }[],
  packages,
};

// Paket detay sayfaları (/paketler/[slug]/, K-30). Hizmet listesi ve gruplar products'ta.
export const packagePage = {
  // "… ek olarak" bandı kaldırıldı; her paket bütün maddeleriyle listelenir (K-40)
  servicesTitle: "Bu pakette neler var?",
  compare: {
    title: "Üç paket yan yana.",
    text: "Her paket bir öncekinin bütün hizmetlerini içerir; tabloda her paketin bütün hizmetleri tek tek yazıyor.",
    groupHead: "Hizmet grubu",
    current: "Bu sayfa",
  },
  cta: {
    // Başlık ve açıklama onaylı metinlerden (camera.steps, footer.cta)
    title: "Sıra sizin markanızda.",
    text: "WhatsApp'tan yazın, size hızlıca dönelim.",
    // "Teklif al" (K-38): mesajda paket adı
    button: quote.label,
    buttonAria: quote.packageAria,
    message: quote.packageMessage,
  },
  others: "Diğer paketler",
  otherAria: (name: string) => `${name} paketine geç`,
};

// "Müşteri yorumları" bölümü (Testimonials.tsx, K-18, halka K-21). Yorumların kendisi aşağıdaki testimonials dizisinde.
// Başlık seçenekleri (kesin seçim kullanıcıda): "Bizi bir de onlardan dinleyin." ·
// "Söz müşterilerimizde." · "Birlikte çalıştıklarımız anlatsın."
export const reviews = {
  id: "yorumlar",
  title: "Bizi bir de onlardan dinleyin.",
  listLabel: "Müşteri yorumları",
};

// Eski sitedeki gerçek müşteri yorumları (creativedijital.istanbul). Metin, isim ve unvan değiştirilmez.

export const testimonials = [
  { quote: "Profesyonel ekibi ve yaratıcı fikirleriyle gerçekten fark yaratan bir ajans. Dijital dünyada güvenle çalışabileceğiniz bir adres.", name: "Gül Eser", role: "Citroën · Müşteri İlişkileri Müdürü" },
  { quote: "Uzun süredir Creative ile çalışıyorum. Stratejileri kişiye özel, her talebe anında cevap veriyorlar; çalışmaları çok profesyonel.", name: "Beyhan Özçelik", role: "Beyhan Özçelik Diş Klinikleri · Kurucu" },
  { quote: "Gast.co olarak tam 1 yıldır sizinle çalışıyoruz. İletişim çok kolay ve hızlı, sizinle çalıştığımız için çok mutluyuz.", name: "Ekrem Uygar Çiner", role: "Gast.co · Kurucu" },
  { quote: "Çekim süreçlerinde birlikte çalıştık. Her zaman çözüm odaklı yaklaşımıyla bizi memnun etti. Tavsiye edeceğimiz bir ajans.", name: "Seval Durmaz", role: "Doğa Koleji · Müşteri İlişkileri" },
  { quote: "Yeşilçam ve The Temple of Coffee olarak iki işletmemizde tüm dijital uygulamalar güvenilir ellerde. Arkama bakmadan ilerliyor.", name: "Halit Emin Güney", role: "Yeşilçam · The Temple of Coffee" },
  { quote: "Kısa süre önce tanışmamıza rağmen uzun bir yol kat ettik. Özellikle çekim konusunda çok başarılılar.", name: "Taha Soydan", role: "Diş Hekimi" },
  { quote: "Creative ile uzun yıllardır çalışıyoruz. Her zaman proaktif yaklaşımlarıyla bizi memnun ettiler. Teşekkür ederiz.", name: "Onur Kulahcıoğlu", role: "Turizm" },
];

// Referanslar (K-23, liste K-29, logolar ve sayfa K-45). Anasayfa bölümü (References.tsx) ve /referanslar/
// sayfası (ReferencesPage.tsx) aynı listeden okur. Başlık kesinleşti (K-25): "Kadrajımızdan geçen markalar."
// brands: 26 marka, sayfadaki sıra (adla duranlar aralara dağıtıldı). logo: public/media/referanslar/ içindeki
//   {logo}.webp (tek renkli maske, rengi CSS verir) ve {logo}-renk.webp (logonun kendi renkleri, sayfada üzerine
//   gelince). width/height: 1x görünür boyut; logolar aynı alanı kaplayacak ve aynı ağırlıkta görünecek şekilde
//   dengelendi (kaynak/referanslar/balance.py, musteri.py). Logosu olanlar anasayfa şeridinde de kayar.
// Logosuz, yalnızca adla: Citroën, Toyota, Ford, Bahçeşehir Koleji (bayi ilişkisi, logo kullanılmayacak),
// Aymira Otel, Haga Burger (logo bekleniyor). docs/04_Icerik.md
type Brand = { name: string; logo?: string; width?: number; height?: number };

const brands: Brand[] = [
  { name: "Citroën" },
  { name: "Özsüt", logo: "ozsut", width: 140, height: 60 },
  { name: "Ninova Premium", logo: "ninova", width: 98, height: 84 },
  { name: "Doğa Koleji", logo: "doga-koleji", width: 61, height: 84 },
  { name: "Toyota" },
  { name: "Gast.co", logo: "gastco", width: 84, height: 84 },
  { name: "Dekart Akademi", logo: "dekart", width: 100, height: 84 },
  { name: "Nazik Home", logo: "nazik-home", width: 201, height: 42 },
  { name: "Ford" },
  { name: "Miniopolis", logo: "miniopolis", width: 160, height: 53 },
  { name: "Aymira Otel" },
  { name: "Tacev Teknoloji", logo: "tacev", width: 84, height: 84 },
  { name: "Bahçeşehir Koleji" },
  { name: "Nefit", logo: "nefit", width: 135, height: 62 },
  { name: "Emlak Noktası", logo: "emlak-noktasi", width: 74, height: 84 },
  { name: "Dolcevita", logo: "dolcevita", width: 265, height: 34 },
  { name: "Eurorepar", logo: "eurorepar", width: 180, height: 47 },
  { name: "İlter Antrepo", logo: "ilter-antrepo", width: 172, height: 49 },
  { name: "Haga Burger" },
  { name: "Beyhan Özçelik", logo: "beyhan-ozcelik", width: 163, height: 51 },
  { name: "Otokoç 2. El", logo: "otokoc-2el", width: 84, height: 84 },
  { name: "Marblebeyond", logo: "marblebeyond", width: 231, height: 36 },
  { name: "Simge Doğru", logo: "simge-dogru", width: 75, height: 84 },
  { name: "Gül Öner", logo: "gul-oner", width: 168, height: 50 },
  { name: "Elif Tahmaz", logo: "elif-tahmaz", width: 92, height: 84 },
  { name: "Anka Kız Öğrenci Yurdu", logo: "anka", width: 129, height: 65 },
];

export const logoSrc = (logo: string, color = false) => `/media/referanslar/${logo}${color ? "-renk" : ""}.webp`;

export const references = {
  id: "referanslar",
  title: "Kadrajımızdan geçen markalar.",
  logosLabel: "Birlikte çalıştığımız markalar",
  brands,
  // Anasayfa bölümünün altındaki bağlantı
  allLink: "Tüm referanslarımız",
};

// Referanslar sayfası (/referanslar/, K-45). Bütün markalar; logosu olanlar logo kartı, olmayanlar ad kartı.
export const referencesPage = {
  path: "/referanslar/",
  meta: {
    title: "Referanslar — Creative Dijital Ajans",
    description:
      "Creative Dijital Ajansın birlikte çalıştığı markalar: Özsüt, Doğa Koleji, Ninova Premium, Gast.co, Otokoç 2. El ve diğerleri. Markanız için teklif alın.",
  },
  title: references.title,
  listLabel: "Markalar",
  end: {
    title: "Bir sonraki kare sizin markanız olsun.",
    button: quote.label,
    aria: quote.aria,
    message: quote.message,
  },
};

// Hakkımızda sayfası (/hakkimizda/, K-24). Metinler eski sitenin Hakkımızda sayfasından
// (creativedijital.istanbul/sayfa-hakkimizda-1) yeniden yazıldı, "siz" diline çevrildi (K-37); anlam değişmedi,
// bilgi eklenmedi. Başlığı kullanıcı önerdi.
export const aboutPage = {
  path: "/hakkimizda/",
  meta: {
    title: "Hakkımızda — Creative Dijital Ajans",
    description:
      "Creative Dijital Ajans'ı tanıyın: İstanbul ve Aydın merkezli kreatif dijital ajans. Yaklaşımımız, misyonumuz, vizyonumuz, değerlerimiz ve nasıl çalıştığımız.",
  },
  homeLink: "Hikayemizi okuyun",
  // Sayfanın arkasında sabit katman: altın çayır, gün batımı (K-26, K-27). Pexels 35962839, Stephen
  // Leonardi (docs/04_Icerik.md). Dosyalar kırık beyaza %58 karıştırılmış halde; dekoratif, alt metni boş.
  // İki aşama (K-27): önce küçük sürüm (~11 KB, açılışta önceden yüklenir), sayfa yüklendikten sonra
  // ekran genişliği × DPR'a göre tek bir net sürüm iner ve küçüğün yerine geçer.
  backdrop: {
    mobileMedia: "(max-width: 767px)",
    preview: {
      mobile: "/media/hakkimizda/cayir-kucuk-mobil-360.webp",
      desktop: "/media/hakkimizda/cayir-kucuk-640.webp",
    },
    // aspect: genişlik / yükseklik (kaplama hesabı için); w artan sırada
    full: {
      mobile: {
        aspect: 1080 / 1920,
        files: [
          { src: "/media/hakkimizda/cayir-net-mobil-720.webp", w: 720 },
          { src: "/media/hakkimizda/cayir-net-mobil-1080.webp", w: 1080 },
        ],
      },
      desktop: {
        aspect: 2400 / 1600,
        files: [
          { src: "/media/hakkimizda/cayir-net-1600.webp", w: 1600 },
          { src: "/media/hakkimizda/cayir-net-2400.webp", w: 2400 },
        ],
      },
    },
  },
  title: "Her markanın anlatılmayı bekleyen bir hikayesi var.",
  slogan: "Dijital dokunuşla markanıza değer katıyoruz.",
  manifesto:
    "Her markanın kendine özgü bir hikayesi olduğuna inanıyoruz. Bizim işimiz o hikayeyi en doğru stratejiyle, en yaratıcı şekilde anlatmak; markanın dijital dünyadaki yolculuğuna yön vermek ve arkasında güçlü, kalıcı bir iz bırakmak.",
  who: {
    title: "Biz kimiz?",
    paragraphs: [
      "Creative Dijital Ajans olarak İstanbul ve Aydın merkezli çalışıyoruz. Sosyal medya yönetimi, kreatif içerik üretimi, dijital reklam kampanyaları, web tasarım ve SEO ile markalara uçtan uca dijital çözümler sunuyoruz.",
      "İçerik üretiminden reklam optimizasyonuna, marka imajını oluşturmaktan müşteri memnuniyetine kadar sürecin her aşamasında yanınızdayız.",
    ],
  },
  pillars: {
    label: "Misyon, vizyon ve değerlerimiz",
    items: [
      { title: "Misyonumuz", text: "Markanın dijital dünyada hedef kitlesiyle bağ kurmasını ve doğru stratejilerle büyümesini sağlamak." },
      { title: "Vizyonumuz", text: "Türkiye'nin en güvenilir ve en yaratıcı dijital ajanslarından biri olmak; yenilikçi bakış açımızla global ölçekte projelere imza atmak." },
      { title: "Değerlerimiz", text: "Başarıyı yalnızca rakamlarla değil, yarattığımız etki ve kurduğumuz güçlü iş ortaklıklarıyla ölçüyoruz; çünkü yaptığımız işe tutkuyla bağlıyız." },
    ],
  },
  // Çalışma adımları (K-41): anasayfadakiyle aynı 5 adım
  process: {
    title: "Nasıl çalışıyoruz?",
    steps: workSteps,
  },
};

// Stüdyo sayfası (/studyo/, K-42). Fotoğraflar henüz yok: dosya yoksa koyu, ışıklı yer tutucu çizilir.
// Fotoğraf eklemek için yalnızca dosyayı public/media/studyo/ içine koyun (derlemede bulunur, kod değişmez):
//   acilis.webp          → açılış (yatay, en az 1920 px genişlik önerilir)
//   konsept-01.webp …    → galeri kareleri (konsept sırasıyla; .jpg ve .avif de olur, en çok ~1600 px)
// Konsept adı ve alt metni gelince name ve alt doldurulur; ad boşken etikette yalnızca "Konsept 01" yazar.
// Konsept adları uydurulmadı (docs/04_Icerik.md).
export const studio = {
  path: "/studyo/",
  dir: "/media/studyo/",
  meta: {
    title: "Stüdyo — Creative Dijital Ajans",
    description:
      "Creative Dijital Ajans stüdyosu: farklı konseptlerle hazırlanmış setlerde markanızın fotoğraf ve video içeriklerini üretiyoruz. Stüdyo çekimi için teklif alın.",
  },
  hero: {
    file: "acilis",
    title: "Farklı konseptler, tek stüdyo.",
    text: "Farklı konseptlerle hazırlanmış stüdyomuzda markanızın fotoğraf ve video içeriklerini üretiyoruz.",
    alt: "Creative Dijital Ajans stüdyosu",
  },
  tour: {
    title: "Konseptler",
    text: "Her konsept ayrı bir set. Markanıza ve içeriğinize uyanı birlikte seçelim.",
    label: (num: string, name: string) => (name ? `Konsept ${num} — ${name}` : `Konsept ${num}`),
    progressAria: "Galeri ilerlemesi",
  },
  // Yer tutucunun ışık rengi (light) yalnızca fotoğraf yokken kullanılır
  concepts: [
    { num: "01", name: "", alt: "", light: "tungsten" },
    { num: "02", name: "", alt: "", light: "cool" },
    { num: "03", name: "", alt: "", light: "sage" },
    { num: "04", name: "", alt: "", light: "orange" },
    { num: "05", name: "", alt: "", light: "white" },
    { num: "06", name: "", alt: "", light: "tungsten" },
  ],
  end: {
    title: "Çekim gününüzü birlikte planlayalım.",
    button: "Stüdyo çekimi için teklif al",
    aria: "Stüdyo çekimi için teklif al: WhatsApp'ta açılır",
    message: "Merhaba, stüdyo çekimi için teklif almak istiyorum.",
  },
};

// Footer (Footer.tsx, K-22): koyu CTA kartı + beyaz panel. Yorumlardan sonra normal akışla gelir.
// CTA başlığı seçenekleri (kesin seçim kullanıcıda): "Anlatın, / nereden başlıyoruz?" ·
// "Fikriniz hazırsa, / ekip de hazır." · "Bir sonraki kare / sizin markanız olsun." ("siz" dili, K-37)
export const footer = {
  cta: {
    title: ["Anlatın,", "nereden başlıyoruz?"],
    text: "WhatsApp'tan yazın, size hızlıca dönelim.",
    button: quote.label,
    buttonAria: quote.aria,
  },
  // PRODUCT.md'deki tanımdan ve onaylı "her şey tek ekipte" farkından
  intro: "İstanbul ve Aydın merkezli 360° dijital ajans. Marka kimliği, sosyal medya, dijital reklam, web ve çekim tek ekipte.",
  // Tanıtım cümlesinin altında, /referanslar/ sayfasına (K-45)
  references: { label: "Referanslar", href: referencesPage.path },
  socialAria: "Sosyal medya",
  social: { instagram: "Instagram", linkedin: "LinkedIn" },
  columns: {
    services: "Hizmetler",
    products: "Hizmet Paketleri",
    contact: "İletişim",
  },
  copyright: "© 2026 Creative Dijital Ajans",
};

