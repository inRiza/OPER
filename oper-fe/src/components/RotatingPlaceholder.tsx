"use client";

import { useEffect, useState } from "react";

export const NEED_EXAMPLES = ["Apa yang kamu butuhkan?", "laundry antar jemput di bawah 8rb/kg", "angkut lemari sabtu pagi", "servis laptop yang panas", "tebengan ke Jatinangor jumat", "print & jilid dekat Ganesha", "permak celana besok sore"];

/** Placeholder palsu yang berganti otomatis. Tampil hanya saat input kosong; input asli tetap punya aria-label. */
export function RotatingPlaceholder({ show, items = NEED_EXAMPLES, every = 2000 }: { show: boolean; items?: string[]; every?: number }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!show) return;
    const t = setInterval(() => setI((x) => (x + 1) % items.length), every);
    return () => clearInterval(t);
  }, [show, items.length, every]);
  if (!show) return null;
  return (
    <span className="ph-rotate" aria-hidden="true">
      <span key={i} className="ph-item">
        {items[i]}
      </span>
    </span>
  );
}
