import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://creativedijital.istanbul"),
  title: "Creative Dijital İstanbul — Kreatif Dijital Ajans",
  description:
    "Creative Dijital İstanbul: kurumsal kimlik, sosyal medya yönetimi, Meta ve Google reklamları, web tasarım ve SEO, e-ticaret, fotoğraf ve video prodüksiyon. İstanbul ve Aydın.",
  openGraph: { title: "Creative Dijital İstanbul", locale: "tr_TR", type: "website" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#050505", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
