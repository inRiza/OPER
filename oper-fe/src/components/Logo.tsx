// Placeholder: logo final belum ditentukan. Ganti isi <Mark> saat aset logo sudah fiks.
export function Mark({ size = 28 }: { size?: number }) {
  return <span className="logo-slot" aria-hidden="true" style={{ width: size, height: size }} />;
}

export function Logo({ size = 28, word = true }: { size?: number; word?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2" aria-label="Oper">
      <Mark size={size} />
      {word && <span className="wordmark">Oper</span>}
    </span>
  );
}
