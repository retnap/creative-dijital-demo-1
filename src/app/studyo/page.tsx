import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import StudioPage from "@/components/StudioPage";
import Footer from "@/components/Footer";
import { studio } from "@/content/site";

// Stüdyo sayfası (K-42): kendi başlığı, açıklaması ve kanonik adresi
export const metadata: Metadata = {
  title: studio.meta.title,
  description: studio.meta.description,
  alternates: { canonical: studio.path },
  openGraph: { title: studio.meta.title, description: studio.meta.description, url: studio.path, locale: "tr_TR", type: "website" },
};

const EXT = [".webp", ".avif", ".jpg", ".jpeg"];

/**
 * public/media/studyo/ içindeki fotoğraflar derlemede okunur (statik çıktı): "acilis", "konsept-01" …
 * adlı dosya varsa adresi döner, yoksa boş kalır ve sayfa yer tutucu çizer. Fotoğraf eklemek için kod
 * değişmez, yalnızca dosya konur.
 */
function findPhotos() {
  const dir = path.join(process.cwd(), "public", studio.dir);
  let files: string[] = [];
  try {
    files = fs.readdirSync(dir);
  } catch {
    // klasör henüz yok: bütün kareler yer tutucu
  }
  const find = (base: string) => {
    const f = EXT.map((e) => base + e).find((name) => files.includes(name));
    return f ? studio.dir + f : "";
  };
  return {
    hero: find(studio.hero.file),
    concepts: studio.concepts.map((c) => find(`konsept-${c.num}`)),
  };
}

export default function Studyo() {
  return (
    <>
      <SmoothScroll />
      <Navbar base="/" solid />
      <main>
        <StudioPage photos={findPhotos()} />
      </main>
      <Footer base="/" />
    </>
  );
}
