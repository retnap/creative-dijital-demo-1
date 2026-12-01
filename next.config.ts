import type { NextConfig } from "next";

// Statik çıktı: `npm run build` → out/ klasörü. Hostinger gibi her paylaşımlı hostinge yüklenebilir.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  // CSS (~8 KB gzip) HTML'e gömülür: ayrı CSS isteği ilk boyamayı engellemesin (K-20)
  experimental: { inlineCss: true },
};

export default nextConfig;
