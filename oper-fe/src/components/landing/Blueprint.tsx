export function Blueprint({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}>
      <defs>
        <pattern id="bp-minor" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        </pattern>
        <pattern id="bp-major" width="160" height="160" patternUnits="userSpaceOnUse">
          <rect width="160" height="160" fill="url(#bp-minor)" />
          <path d="M160 0H0V160" fill="none" stroke="rgba(173,240,126,0.12)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#bp-major)" />
    </svg>
  );
}
