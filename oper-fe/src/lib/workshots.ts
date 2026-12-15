import type { Service } from "@oper/be/seed";
import { portfolio } from "./portfolio";
import type { ProfileEdit, WorkShot } from "./store";

export type GalleryItem = {
  id: string;
  caption: string;
  photo: string;
  daysAgo: number;
  serviceId: string | null;
  /** upload: diunggah penyedia, job: terhubung ke pekerjaan selesai di Oper, sample: foto contoh seed */
  kind: "upload" | "job" | "sample";
  pinned: boolean;
};

const DAY = 86400000;

/** Galeri hasil kerja penyedia: foto unggahan sendiri, lalu foto contoh (kalau tidak disembunyikan). Yang disematkan selalu di depan. */
export function gallery(providerId: string, services: Service[], shots: WorkShot[], profile: ProfileEdit | undefined): GalleryItem[] {
  const pinned = profile?.pinned ?? [];
  const own: GalleryItem[] = shots
    .filter((s) => s.providerId === providerId)
    .map((s) => ({ id: s.id, caption: s.caption, photo: s.img, daysAgo: Math.max(0, Math.floor((Date.now() - s.at) / DAY)), serviceId: s.serviceId, kind: s.convId ? "job" : "upload", pinned: pinned.includes(s.id) }));
  const samples: GalleryItem[] = profile?.hideSamples
    ? []
    : portfolio(providerId, services).map((s) => ({ id: s.id, caption: s.caption, photo: s.photo, daysAgo: s.daysAgo, serviceId: s.serviceId, kind: "sample", pinned: pinned.includes(s.id) }));
  const all = [...own, ...samples];
  return [...all.filter((x) => x.pinned), ...all.filter((x) => !x.pinned)];
}

/** Perkecil foto di perangkat sebelum disimpan, supaya muat di penyimpanan lokal prototipe. */
export function compressImage(file: File, max = 900, quality = 0.74): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Foto tidak bisa dibaca"));
    };
    img.src = url;
  });
}
