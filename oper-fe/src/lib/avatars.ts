// 🧪 Foto profil contoh untuk akun seed, dari Unsplash (lisensi Unsplash, gratis dipakai).
// Pengguna nyata memakai foto mereka sendiri; nama yang tidak ada di sini tetap tampil sebagai inisial.
const FACES: Record<string, string> = {
  "Bu Rina": "1746689052376-8525f3f498fa",
  "Pak Asep": "1710563849800-73af5bfc9f36",
  "Dimas Pratama": "1544168190-79c17527004f",
  "Kak Wulan": "1550546094-9835463f9f71",
  "Yusuf Servis": "1603188336186-747dd93bd45d",
  "Nia Laundry": "1718048170732-0ef8a77fce9e",
  "Pak Heru": "1710488140472-250b74428602",
  Salsa: "1613447895817-e617a4093f50",
  Bagas: "1565016941625-2bee25d37f72",
  "Bu Ita Jahit": "1533205376856-493253fd33f1",
  "Fajar Print": "1526218769555-7a8cced31a78",
  Rani: "1558027309-0844844295f7",
  "Oki Teknik": "1647473824609-748cc19b482d",
  Maya: "1613447895590-97f008b7fff3",
  "Mas Anton": "1616419961374-bcafccc6239b",
  Sari: "1634707532472-00e23a3a5f43",
  Raka: "1660412625493-0c8266edddb8",
  Dewi: "1613909707776-098e961198dc",
  Fikri: "1569627392127-7c78399c7424",
  Nadia: "1710488140888-88896ecafdcd",
  "Bu Lilis": "1667132713689-dfe53c325445",
  "Pak Darto": "1595345639192-5ae79fc1a715",
  Rara: "1619431667975-e93b820cde63",
  Ilham: "1603696774332-6dcf0e5aa964",
  Tiara: "1648220873596-8533f4b2d3e0",
  Yoga: "1692488650090-e515b959d204",
  Mega: "1700638528042-67e88d66c626",
};

/** URL foto wajah untuk nama seed, atau null kalau tidak ada. */
export function faceFor(name: string, px = 96): string | null {
  const id = FACES[name];
  return id ? `https://images.unsplash.com/photo-${id}?w=${px}&h=${px}&fit=crop&crop=faces&auto=format&q=70` : null;
}
