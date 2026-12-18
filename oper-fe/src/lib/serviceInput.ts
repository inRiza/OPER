import type { Service } from "@oper/be/seed";

/** Bentuk isian layanan untuk PATCH /api/services/[id] dari objek Service yang sudah ada. */
export function serviceInput(s: Service) {
  return {
    category: s.category,
    title: s.title,
    description: s.description,
    areas: s.areas,
    schedule: s.schedule,
    pickup: s.pickup === true ? "yes" : s.pickup === false ? "no" : "depends",
    pickupAreas: s.pickup === true ? (s.pickupAreas ?? []) : [],
    packages: s.packages.map((p) => ({ name: p.name, priceMin: p.priceMin, priceMax: p.priceMax ?? null, unit: p.unit, includes: p.includes ?? [], leadTime: p.leadTime ?? null })),
    minOrder: s.minOrder ?? null,
    extraFees: s.extraFees === undefined ? null : s.extraFees,
    notServed: s.notServed ?? [],
    paymentMethods: s.paymentMethods ?? [],
    aliases: s.aliases ?? [],
    terms: s.terms,
    faq: s.faq,
    fieldSources: {},
  };
}
