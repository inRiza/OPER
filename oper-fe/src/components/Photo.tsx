/* Foto eksternal (Unsplash). Pakai <img> biasa supaya tidak butuh konfigurasi remotePatterns. */
export function Photo({ src, alt = "", className = "", eager = false }: { src: string; alt?: string; className?: string; eager?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={`photo ${className}`} loading={eager ? "eager" : "lazy"} decoding="async" />;
}
