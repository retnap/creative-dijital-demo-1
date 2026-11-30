import { camera } from "@/content/site";

/**
 * YER TUTUCU — Claude Code ile yapılacak.
 * Hedef: 3 kamera karesi (dağınık → yarı birleşik → birleşik) kaydırmaya bağlı geçiş.
 * Ayrıntılar: docs/03_KameraSahnesi.md
 * Şimdilik yalnızca son kareyi gösterir.
 */
export default function CameraScroll() {
  const last = camera.states[camera.states.length - 1];
  return (
    <section aria-label="Kamera" style={{ minHeight: "100svh", display: "grid", placeItems: "center", background: "#050505" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={last.src} width={camera.width} height={camera.height} alt="" style={{ width: "100%", height: "auto", maxWidth: 1920 }} />
    </section>
  );
}
