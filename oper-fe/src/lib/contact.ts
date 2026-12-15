// Privasi kontak (PRD M12): nomor disamarkan di chat sampai ada kesepakatan, lalu dibuka untuk kedua pihak.

const DAY = 86400000;

/** Samarkan nomor HP, akun medsos, dan email di teks chat sebelum kesepakatan. */
export function maskContacts(text: string): { text: string; masked: boolean } {
  let masked = false;
  const out = text
    .replace(/(\+62|62|0)8[\d\s.\-]{7,14}\d/g, () => ((masked = true), "[nomor disamarkan]"))
    .replace(/\b[\w.+-]+@[\w-]+\.[\w.]+\b/g, () => ((masked = true), "[email disamarkan]"))
    .replace(/\b(?:line|id line|ig|instagram|wa|whatsapp)\s*[:@]\s*@?[\w.]{3,}/gi, () => ((masked = true), "[kontak disamarkan]"));
  return { text: out, masked };
}

/** 🧪 Nomor contoh untuk akun seed. Awalan 0800 sengaja bukan nomor HP supaya tidak menghubungi orang sungguhan. */
export function demoPhone(name: string) {
  let h = 7;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const d = String(h % 10000).padStart(4, "0");
  return `0800-${d.slice(0, 2)}${d.slice(2)}-${String((h >>> 8) % 1000).padStart(3, "0")}`;
}

type JobLike = { status: string; agreedAt: number; doneAt?: number; cancelledAt?: number; confirmedAt?: number } | null | undefined;

/** Kontak terbuka sejak disepakati, disembunyikan lagi 7 hari setelah selesai/batal. */
export function contactOpen(job: JobLike, now = Date.now()) {
  if (!job) return false;
  const endedAt = job.cancelledAt ?? job.confirmedAt ?? job.doneAt;
  return !endedAt || now - endedAt < 7 * DAY;
}
