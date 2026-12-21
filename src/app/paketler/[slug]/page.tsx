import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import PackagePage from "@/components/PackagePage";
import Footer from "@/components/Footer";
import { products } from "@/content/site";

// Paket sayfaları (K-30): /paketler/starter/, /paketler/premium/, /paketler/dijital-360/.
// Statik çıktıda üçü de derlemede üretilir; başka adres yok (eski /paketler/yukselis/ → .htaccess, vercel.json).
export const dynamicParams = false;

export function generateStaticParams() {
  return products.packages.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = products.packages.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: p.meta.title,
    description: p.meta.description,
    alternates: { canonical: p.href },
    openGraph: { title: p.meta.title, description: p.meta.description, url: p.href, locale: "tr_TR", type: "website" },
  };
}

export default async function Paket({ params }: Props) {
  const { slug } = await params;
  if (!products.packages.some((p) => p.slug === slug)) notFound();
  return (
    <>
      <SmoothScroll />
      <Navbar base="/" solid />
      {/* Açık zeminli sayfa (K-25, K-30): globals.css → body:has([data-page="light"]) */}
      <main data-page="light">
        <PackagePage slug={slug} />
      </main>
      <Footer base="/" />
    </>
  );
}
