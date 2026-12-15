/** Pola jalan tipis sebagai tekstur latar, warisan gaya "peta lingkungan" Oper. */
export function StreetPattern({ className = "", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const stroke = tone === "dark" ? "rgba(255,255,255,0.04)" : "rgba(23,33,28,0.045)";
  return (
    <svg aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}>
      <defs>
        <pattern id={`sp-${tone}`} width="120" height="90" patternUnits="userSpaceOnUse" patternTransform="rotate(-4)">
          <path d="M0 0H120M0 0V90M0 45H120M60 0V90" stroke={stroke} strokeWidth="6" />
          <path d="M0 22H120M30 0V90" stroke={stroke} strokeWidth="2" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#sp-${tone})`} />
    </svg>
  );
}
