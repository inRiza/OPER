import { Car, GraduationCap, Hammer, Laptop, LayoutGrid, Printer, Scissors, Shirt, ShoppingBag, SprayCan, Truck, type LucideIcon } from "lucide-react";

const MAP: Record<string, LucideIcon> = { tebengan: Car, jastip: ShoppingBag, angkut: Truck, laundry: Shirt, bersih: SprayCan, servis: Laptop, tukang: Hammer, les: GraduationCap, print: Printer, jahit: Scissors };

export function CatIcon({ code, size = 20 }: { code: string | null; size?: number }) {
  const I = (code && MAP[code]) || LayoutGrid;
  return <I size={size} strokeWidth={1.75} />;
}
