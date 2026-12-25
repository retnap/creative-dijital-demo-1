import type { Metadata, Viewport } from "next";
import "./globals.css";
import { brand, site } from "@/content/site";

export const metadata: Metadata = {
  metadataBase: new URL("https://creativedijital.istanbul"),
  title: site.title,
  description: site.description,
  openGraph: { title: site.title, description: site.description, siteName: brand.name, locale: "tr_TR", type: "website" },
  alternates: { canonical: "/" },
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
