export function Mark({ size = 28, live = false }: { size?: number; live?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className={`oper-mark${live ? " is-live" : ""}`}>
      <rect width="32" height="32" rx="8" fill="#048A24" />
      <path className="oper-half-a" d="M15 9.6a6.6 6.6 0 0 0 0 13.2" fill="none" stroke="#FFFFFF" strokeWidth="4.4" strokeLinecap="round" />
      <path className="oper-half-b" d="M17.4 7.2a6.6 6.6 0 0 1 0 13.2" fill="none" stroke="#ADF07E" strokeWidth="4.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ size = 28, word = true, light = false }: { size?: number; word?: boolean; light?: boolean }) {
  return (
    <span className="oper-logo inline-flex items-center gap-2" aria-label="Oper">
      <Mark size={size} />
      {word && (
        <span className="wordmark" style={{ fontSize: Math.round(size * 0.8), color: light ? "#fff" : undefined }}>
          oper
        </span>
      )}
    </span>
  );
}
