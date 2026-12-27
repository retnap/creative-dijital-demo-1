import type { Metadata } from "next";
import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import ReferencesPage from "@/components/ReferencesPage";
import Footer from "@/components/Footer";
import { referencesPage } from "@/content/site";

// Referanslar sayfası (K-45): kendi başlığı, açıklaması ve kanonik adresi
export const metadata: Metadata = {
  title: referencesPage.meta.title,
  description: referencesPage.meta.description,
  alternates: { canonical: referencesPage.path },
  openGraph: { title: referencesPage.meta.title, description: referencesPage.meta.description, url: referencesPage.path, locale: "tr_TR", type: "website" },
};

export default function Referanslar() {
  return (
    <>
      <SmoothScroll />
      <Navbar base="/" solid />
      {/* Açık zeminli sayfa (K-25): globals.css → body:has([data-page="light"]) */}
      <main data-page="light">
        <ReferencesPage />
      </main>
      <Footer base="/" />
    </>
  );
}
