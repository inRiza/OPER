import { isOpenAt, withNeighbors, type AreaCode, type CategoryCode } from "./domain";
import { priceFrom, provider, type Service } from "./seed";

export type Filters = {
  q: string | null;
  category: CategoryCode | null;
  areas: AreaCode[];
  maxPrice: number | null;
  unit: string | null;
  pickup: boolean | null;
  openNow: boolean;
  isQuestion: boolean;
};

export const EMPTY_FILTERS: Filters = { q: null, category: null, areas: [], maxPrice: null, unit: null, pickup: null, openNow: false, isQuestion: false };

export type Result = { service: Service; score: number; nearby: boolean };

function norm(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}
function trigram(a: string, b: string) {
  const g = (s: string) => {
    const t = `  ${s} `;
    const out = new Set<string>();
    for (let i = 0; i < t.length - 2; i++) out.add(t.slice(i, i + 3));
    return out;
  };
  const A = g(a);
  const B = g(b);
  let inter = 0;
  A.forEach((x) => B.has(x) && inter++);
  return inter / (A.size + B.size - inter || 1);
}

function textScore(s: Service, q: string) {
  const words = norm(q).split(/\s+/).filter((w) => w.length > 2);
  if (!words.length) return 0;
  const title = norm(`${s.title} ${(s.aliases ?? []).join(" ")}`);
  const body = norm(`${s.description} ${s.terms ?? ""} ${s.packages.map((p) => `${p.name} ${(p.includes ?? []).join(" ")}`).join(" ")} ${(s.aliases ?? []).join(" ")} ${s.faq.map((f) => `${f.q} ${f.a}`).join(" ")}`);
  let score = 0;
  for (const w of words) {
    if (title.includes(w)) score += 1;
    else if (body.includes(w)) score += 0.5;
    else score += Math.max(...title.split(/\s+/).map((t) => trigram(t, w))) > 0.45 ? 0.4 : 0;
  }
  return score / words.length;
}

export function searchServices(all: Service[], f: Filters, myArea: AreaCode | null, now = new Date()): Result[] {
  const areas = f.areas.length ? f.areas : myArea ? [myArea] : [];
  const reach = areas.length ? withNeighbors(areas) : null;
  const out: Result[] = [];
  for (const s of all) {
    if (s.status === "paused") continue;
    if (f.category && s.category !== f.category) continue;
    if (reach && !s.areas.some((a) => reach.includes(a))) continue;
    const pf = priceFrom(s);
    if (f.maxPrice != null && pf != null && pf > f.maxPrice) continue;
    if (f.pickup === true && s.pickup === false) continue;
    if (f.openNow && isOpenAt(s.schedule, now) === false) continue;
    const ts = f.q ? textScore(s, f.q) : 0;
    if (f.q && !f.category && ts === 0) continue;
    const direct = areas.length ? s.areas.some((a) => areas.includes(a)) : true;
    const p = provider(s.providerId);
    const trust = Math.min(1, p.completed / 40) * 0.3 + (p.verified ? 0.1 : 0);
    out.push({ service: s, score: ts + (direct ? 0.5 : 0) + trust, nearby: !direct });
  }
  return out.sort((a, b) => {
    const an = priceFrom(a.service) == null ? 1 : 0;
    const bn = priceFrom(b.service) == null ? 1 : 0;
    if (an !== bn) return an - bn;
    return b.score - a.score;
  });
}
export function publicSummary(s: Service) {
  const p = provider(s.providerId);
  return {
    title: s.title,
    category: s.category,
    provider: p.name,
    areas: s.areas,
    route: s.routeFrom && s.routeTo ? `${s.routeFrom} – ${s.routeTo}` : null,
    description: s.description || null,
    packages: s.packages.map((x) => ({ name: x.name, price_min: x.priceMin, price_max: x.priceMax ?? null, unit: x.unit, note: x.note ?? null, includes: x.includes ?? [], lead_time: x.leadTime ?? null })),
    price_from: priceFrom(s),
    schedule: s.schedule,
    pickup_delivery: s.pickup,
    pickup_areas: s.pickupAreas ?? [],
    min_order: s.minOrder ?? null,
    extra_fees: s.extraFees === undefined ? null : s.extraFees,
    not_served: s.notServed ?? [],
    payment_methods: s.paymentMethods ?? [],
    terms: s.terms,
    faq: s.faq,
    updated_at: s.updatedAt ?? null,
    completed_jobs: p.completed,
    recommend_pct: p.recommendTotal ? Math.round((p.recommendYes / p.recommendTotal) * 100) : null,
    reply_median_min: p.replyMin,
    phone_verified: p.verified,
  };
}
export type PublicService = ReturnType<typeof publicSummary>;
