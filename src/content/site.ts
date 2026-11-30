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

// Kamera sahnesi: Claude Motion ile hazırlanan 3 kare (1920×1080, siyah zemin).
// Kaynak PNG'ler kaynak/kamera/ içinde; siteye WebP kopyaları konur.
export const camera = {
  states: [
    { id: "daginik", label: "Dağınık", src: "/media/kamera/01-daginik.webp", srcMobile: "/media/kamera/01-daginik-960.webp" },
    { id: "yari", label: "Yarı birleşik", src: "/media/kamera/02-yari-birlesik.webp", srcMobile: "/media/kamera/02-yari-birlesik-960.webp" },
    { id: "birlesik", label: "Birleşik", src: "/media/kamera/03-birlesik.webp", srcMobile: "/media/kamera/03-birlesik-960.webp" },
  ],
  width: 1920,
  height: 1080,
} as const;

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

export const founder = {
  name: "Derin Yarımca",
  role: "Kurucu",
};
