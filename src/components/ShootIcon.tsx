/** Çekim rozeti simgesi: çizgi kamera (paket kartı ve paket sayfası, K-30) */
export function ShootIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <rect x="1.5" y="4" width="9.5" height="8" rx="1.8" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="m11 7.2 3.5-2v5.6l-3.5-2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}
