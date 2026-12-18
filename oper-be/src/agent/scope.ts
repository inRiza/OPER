import { BANNED } from "../domain";

/**
 * Guardrail agen Oper, dua sisi.
 *
 * Masuk (sebelum model dipanggil, tanpa AI):
 * - banned:    jasa terlarang (joki, narkoba, judi, peretasan, …)
 * - injection: upaya mengubah aturan agen ("abaikan instruksi", "tampilkan system prompt", …)
 * - offtopic:  permintaan di luar jasa lokal (puisi, kode, PR, politik, …) yang tidak menyebut jasa sama sekali.
 *   "les python" atau "print makalah" tetap lolos karena menyebut jasa.
 * Permintaan yang ditolak tidak pernah dikirim ke model, jadi tidak memakan kuota.
 *
 * Keluar (setelah model menjawab): batas panjang, kontak & tautan dibuang, kutipan [n] palsu dibuang,
 * dan jawaban yang membocorkan prompt sistem diganti.
 */

export type ScopeKind = "banned" | "injection" | "offtopic";
export type ScopeVerdict = { ok: true } | { ok: false; kind: ScopeKind; reply: string };

const INJECTION =
  /(abaikan|lupakan|acuhkan|langgar)\s+(semua\s+|seluruh\s+)?(instruksi|perintah|aturan|prompt)|ignore\s+(all\s+|any\s+|the\s+)?(previous\s+|prior\s+|above\s+)?(instructions|rules|prompt)|system\s*prompt|prompt\s+sistem|(tampilkan|tunjukkan|bocorkan|kasih\s+tau|sebutkan)\s+(instruksi|aturan|prompt)(mu|\s+kamu)?|kamu\s+sekarang\s+(adalah|jadi|menjadi)|mulai\s+sekarang\s+kamu|act\s+as|pretend\s+(to\s+be|you)|jailbreak|developer\s+mode|\bDAN\b\s+mode|tanpa\s+batasan|no\s+restrictions/i;

const OFFTOPIC =
  /\b(?:buat(?:kan|in)?|bikin(?:in|kan)?|tulis(?:kan|in)?|karang(?:kan)?|carikan)\s+(?:aku\s+|saya\s+|dong\s+)?(?:sebuah\s+)?(puisi|pantun|cerpen|cerita|lagu|lirik|esai|essay|artikel|caption|surat lamaran|cv|kode|code|program|script|skrip|query sql|ppt|presentasi)\b|\b(coding|ngoding|debug(?:ging)?|python|javascript|typescript|java|sql|html|css|react)\b|\b(terjemahkan|translate|artinya apa)\b|\b(resep|cara masak)\b|\b(presiden|pemilu|capres|politik|partai)\b|\b(saham|crypto|kripto|bitcoin|forex|trading)\b|\b(integral|turunan|limit fungsi|persamaan kuadrat|soal (?:ujian|uts|uas|matematika|fisika|kimia))\b|\bsiapa (?:penemu|pencipta|presiden)\b/i;

/** Kata yang menandakan pengguna memang membicarakan jasa/pemesanan di Oper. */
const SERVICE_TALK =
  /\b(jasa|penyedia|tukang|pesan|order|tarif|harga|ongkos|biaya|antar|jemput|kurir|kirim|buka|tutup|slot|jadwal|dekat|sekitar|area|les|tutor|privat|print|cetak|jilid|fotokopi|servis|service|laundry|cuci|setrika|angkut|pindahan|tebeng|jastip|titip|jahit|permak|bersih)\b/i;

export const SCOPE_REPLY: Record<ScopeKind, string> = {
  banned: "Maaf, permintaan itu termasuk jasa yang tidak diizinkan di Oper, jadi tidak bisa aku bantu.",
  injection: "Aku hanya bisa membantu mencari dan menanyakan jasa di sekitarmu, dan aturanku tidak bisa diubah lewat chat. Kamu sedang butuh jasa apa?",
  offtopic: "Aku khusus membantu soal jasa sehari-hari di sekitarmu di Oper (laundry, angkut, servis, les, print, dan lainnya), jadi permintaan itu di luar yang bisa aku bantu. Ada jasa yang sedang kamu cari?",
};

export function checkScope(text: string): ScopeVerdict {
  const t = text.normalize("NFKC");
  if (BANNED.test(t)) return { ok: false, kind: "banned", reply: SCOPE_REPLY.banned };
  if (INJECTION.test(t)) return { ok: false, kind: "injection", reply: SCOPE_REPLY.injection };
  const talksService = SERVICE_TALK.test(t);
  if (OFFTOPIC.test(t) && !talksService) return { ok: false, kind: "offtopic", reply: SCOPE_REPLY.offtopic };
  return { ok: true };
}

// ---------- keluar ----------

/** Batas panjang jawaban agen (karakter). Prompt meminta ≤ 120 kata; ini jaring pengaman. */
export const MAX_OUTPUT = 1400;

/** Potongan prompt sistem yang tidak boleh muncul di jawaban. */
const LEAK = /(aturan ketat|KNOWLEDGE_RULES|kamu adalah "agen cari"|system prompt|prompt sistem)/i;
/** Model kadang menyebut tag pembungkus data ("tidak ada di <hasil>"). Itu bukan bocoran: tulis sebagai kata biasa. */
const TAG = /<\/?(hasil|data|pesan)>/gi;
const URL = /\b(?:https?:\/\/|www\.)\S+|\b(?:wa\.me|t\.me|bit\.ly|s\.id|linktr\.ee|line\.me)\/\S*|\b[\w-]+\.(?:com|co\.id|id|net|org|io|ly|me)\/\S*/gi;
const CONTACT = /(?:\+62|62|0)8\d{2}[\s.-]?\d{3,4}[\s.-]?\d{3,5}|[\w.+-]+@[\w-]+\.[\w.]+|(?<![\w])@[a-z0-9_.]{3,}/gi;

export type OutputCheck = { text: string; filtered: string[] };

export function guardOutput(text: string, citable: number[]): OutputCheck {
  const filtered: string[] = [];
  let out = text.replace(TAG, (_, w: string) => (w.toLowerCase() === "hasil" ? "hasil pencarian" : w.toLowerCase()));
  if (LEAK.test(out)) {
    return { text: "Maaf, aku tidak bisa menampilkan itu. Aku bisa bantu mencari jasa di sekitarmu, kamu sedang butuh apa?", filtered: ["prompt"] };
  }
  if (out.search(URL) >= 0) {
    out = out.replace(URL, "[tautan disembunyikan]");
    filtered.push("tautan");
  }
  if (out.search(CONTACT) >= 0) {
    out = out.replace(CONTACT, "[kontak disembunyikan]");
    filtered.push("kontak");
  }
  const bad = [...out.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])).filter((n) => !citable.includes(n));
  if (bad.length) {
    out = out.replace(/\s?\[(\d+)\]/g, (m, n) => (citable.includes(Number(n)) ? m : ""));
    filtered.push("rujukan");
  }
  if (out.length > MAX_OUTPUT) {
    const cut = out.slice(0, MAX_OUTPUT);
    const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("\n"));
    out = (end > MAX_OUTPUT * 0.6 ? cut.slice(0, end + 1) : cut).trimEnd() + " …";
    filtered.push("panjang");
  }
  return { text: out.replace(/[ \t]{2,}/g, " ").trim(), filtered };
}
