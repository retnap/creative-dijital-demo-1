/**
 * Ajans logosundaki göz simgesi (eski logodan yeniden çizildi).
 * innerClass: iç dairenin rengi CSS'ten gelsin diye (ör. navbar'ın şeffaf/beyaz geçişi).
 */
export function Eye({ className, inner = "#fff", innerClass }: { className?: string; inner?: string; innerClass?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 64" aria-hidden="true">
      <path d="M2 32 C24 4 96 4 118 32 C96 60 24 60 2 32 Z" fill="currentColor" />
      <circle cx="60" cy="32" r="22" fill={innerClass ? undefined : inner} className={innerClass} />
      <path d="M60 10v44M38 32h44" stroke="currentColor" strokeWidth="2.2" />
      <path d="M60 20 C61.5 29 63 30.5 72 32 C63 33.5 61.5 35 60 44 C58.5 35 57 33.5 48 32 C57 30.5 58.5 29 60 20 Z" fill="currentColor" />
    </svg>
  );
}
