// Sitenin bütün metinleri, iletişim bilgileri ve medya adresleri burada.
// İçerik değişikliği için yalnızca bu dosyayı düzenleyin. Bileşenlerde sabit metin olmaz.

export const contact = {
  email: "info@creativedijital.istanbul",
  phoneDisplay: "0530 047 68 95",
  phoneIntl: "905300476895",
  address: "Sosko İş Hanı, İstanbul",
  cities: "İstanbul · Aydın",
  instagram: "#",
  linkedin: "#",
};

export const whatsappLink = (text?: string) =>
  `https://wa.me/${contact.phoneIntl}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

// Kamera sahnesi. Kaynak video kaynak/kamera/ içinde; siteye WebP kareler konur.
export const camera = {
  // Kling AI birleşme videosundan kare dizisi (K-10, docs/13_KameraDizisi.md).
  // 001 = dağınık, son kare = birleşik. Sahnede ters oynar: birleşikten dağınığa (K-11).
  // Ekran ≤ 860 px ise mobil set.
  sequence: {
    desktop: { dir: "/media/kamera-dizi/masaustu/", count: 61, width: 1280, height: 720 },
    mobile: { dir: "/media/kamera-dizi/mobil/", count: 41, width: 768, height: 432 },
    mobileQuery: "(max-width: 860px)",
  },
  // Açılışta canvas'tan önce görünen net fotoğraf (son kareyle aynı kadraj)
  still: { desktop: "/media/kamera/03-birlesik.webp", mobile: "/media/kamera/03-birlesik-960.webp", width: 1920, height: 1080 },
  alt: "Lensi, kafesi, monitörü ve bataryası takılı, birleşik bir sinema kamerası",

  headline: "Çekimi de biz yapıyoruz.",
  lede: "Kimliğin, reklamın, siten ve çekimin tek ekipte. İstanbul ve Aydın.",

  // Kontakt baskısı kenar yazıları (film kenarı)
  rebate: {
    roll: "CD-İST 03",
    city: "İstanbul",
    frameWord: "Kare",
  },
} as const;

/** Dizideki n. karenin adresi (1'den başlar): 001.webp … */
export const frameSrc = (set: { dir: string }, n: number) => `${set.dir}${String(n).padStart(3, "0")}.webp`;

export const brand = {
  wordmark: "creative",
  name: "Creative Dijital İstanbul",
  cta: "WhatsApp'tan yaz",
  ctaAria: "WhatsApp'tan Creative Dijital'e yaz",
  ctaMessage: "Merhaba, sitenizden yazıyorum.",
};

export const services = {
  intro:
    "İstanbul ve Aydın'dan; yerel işletmelerden kurumsal markalara kadar, markaları tek tek hizmetlerle değil, birbirine bağlı bir sistemle büyütüyoruz.",
  items: [
    { title: "Kurumsal Kimlik", shape: "bars", text: "Logodan renk paletine, tipografiden kartvizite; markanın her yerde aynı sesle konuşmasını sağlayan görsel bir sistem kuruyoruz." },
    { title: "Sosyal Medya Yönetimi", shape: "triangle", text: "İçerik planı, tasarım, Reels ve topluluk yönetimi. Takipçiyi değil, markayı hatırlayan bir kitle büyütüyoruz." },
    { title: "Meta & Google Reklam", shape: "circle", text: "Instagram, Facebook ve Google'da hedefli kampanyalar. Bütçeyi gösterime değil; mesaja, aramaya ve satışa dönüştürüyoruz." },
    { title: "Web Tasarım & SEO", shape: "square", text: "Hızlı açılan, mobilde kusursuz, Google'da bulunan siteler. Tasarımı da altyapıyı da aynı ekip kuruyor." },
    { title: "E-Ticaret", shape: "hex", text: "Mağaza kurulumu, ürün içerikleri ve satış kampanyaları. Sepete ekleme ile ödeme arasındaki her adımı sadeleştiriyoruz." },
    { title: "Fotoğraf & Video Prodüksiyon", shape: "diamond", text: "Ürün çekimi, tanıtım filmi, sosyal medya videoları. Fikri kâğıttan kadraja kendi ekibimizle taşıyoruz." },
  ] as const,
};

// Eski sitedeki gerçek müşteri yorumları (creativedijital.istanbul)

export const testimonials = [
  { quote: "Profesyonel ekibi ve yaratıcı fikirleriyle gerçekten fark yaratan bir ajans. Dijital dünyada güvenle çalışabileceğiniz bir adres.", name: "Gül Eser", role: "Citroën · Müşteri İlişkileri Müdürü" },
  { quote: "Uzun süredir Creative ile çalışıyorum. Stratejileri kişiye özel, her talebe anında cevap veriyorlar; çalışmaları çok profesyonel.", name: "Beyhan Özçelik", role: "Beyhan Özçelik Diş Klinikleri · Kurucu" },
  { quote: "Gast.co olarak tam 1 yıldır sizinle çalışıyoruz. İletişim çok kolay ve hızlı, sizinle çalıştığımız için çok mutluyuz.", name: "Ekrem Uygar Çiner", role: "Gast.co · Kurucu" },
  { quote: "Çekim süreçlerinde birlikte çalıştık. Her zaman çözüm odaklı yaklaşımıyla bizi memnun etti. Tavsiye edeceğimiz bir ajans.", name: "Seval Durmaz", role: "Doğa Koleji · Müşteri İlişkileri" },
  { quote: "Yeşilçam ve The Temple of Coffee olarak iki işletmemizde tüm dijital uygulamalar güvenilir ellerde. Arkama bakmadan ilerliyor.", name: "Halit Emin Güney", role: "Yeşilçam · The Temple of Coffee" },
  { quote: "Kısa süre önce tanışmamıza rağmen uzun bir yol kat ettik. Özellikle çekim konusunda çok başarılılar.", name: "Taha Soydan", role: "Diş Hekimi" },
  { quote: "Creative ile uzun yıllardır çalışıyoruz. Her zaman proaktif yaklaşımlarıyla bizi memnun ettiler. Teşekkür ederiz.", name: "Onur Kulahcıoğlu", role: "Turizm" },
];

// Geçici bölüm: kamera geçişini görmek için. TempSection ile birlikte silinecek.
export const tempSection = {
  title: "Hizmetler — geçici",
};

export const founder = {
  name: "Derin Yarımca",
  role: "Kurucu",
};
