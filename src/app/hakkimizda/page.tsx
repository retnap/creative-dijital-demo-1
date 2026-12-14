import type { Metadata } from "next";
import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import AboutPage from "@/components/AboutPage";
import Footer from "@/components/Footer";
import { aboutPage } from "@/content/site";

// Hakkımızda sayfası (K-24): kendi başlığı, açıklaması ve kanonik adresi
export const metadata: Metadata = {
  title: aboutPage.meta.title,
  description: aboutPage.meta.description,
  alternates: { canonical: aboutPage.path },
  openGraph: { title: aboutPage.meta.title, description: aboutPage.meta.description, url: aboutPage.path, locale: "tr_TR", type: "website" },
};

export default function Hakkimizda() {
  return (
    <>
      <SmoothScroll />
      <Navbar base="/" solid />
      {/* Açık zeminli sayfa (K-25): globals.css → body:has([data-page="light"]) */}
      <main data-page="light">
        <AboutPage />
      </main>
      <Footer base="/" />
    </>
  );
}
