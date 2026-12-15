"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BadgeCheck, CalendarPlus, Check, ChevronRight, CircleDollarSign, ClipboardList, Clock, HandCoins, Megaphone, MessageCircle, Search, Star, Trash2, Wallet, Wrench } from "lucide-react";
import { CATEGORIES, catLabel, rupiah } from "@oper/be/domain";
import { CatIcon } from "@/components/icons";
import { Empty, Field, Sheet } from "@/components/ui";
import { DAY_SHORT, TEMPLATES, activityLog, dayKey, hm, jobEvents, planEvents, providerTasks, simBookings, startOfDay, weekFrom, acceptedQuote, type Ev, type LogRow } from "@/lib/agenda";
import { useStore, type Plan } from "@/lib/store";

function WeekStrip({ days, sel, onSel, dots }: { days: number[]; sel: number; onSel: (d: number) => void; dots: Map<number, number> }) {
  return (
    <div className="week" role="group" aria-label="Pilih hari">
      {days.map((d, i) => {
        const date = new Date(d);
        const n = dots.get(d) ?? 0;
        return (
          <button key={d} className="week-day" aria-pressed={d === sel} onClick={() => onSel(d)} aria-label={`${date.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" })}, ${n} agenda`}>
            <span>{i === 0 ? "Hari ini" : DAY_SHORT[date.getDay()]}</span>
            <b>{date.getDate()}</b>
            <span className="week-dots" aria-hidden>
              {Array.from({ length: Math.min(n, 3) }, (_, k) => (
                <i key={k} />
              ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function EventCard({ e, actions }: { e: Ev; actions?: React.ReactNode }) {
  const body = (
    <div className={`slot-card ${e.kind === "sim" ? "sim" : e.kind === "plan" ? "plan" : ""} ${e.plan?.done ? "opacity-60" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`font-semibold leading-snug ${e.plan?.done ? "line-through" : ""}`}>{e.title}</p>
          {e.sub && <p className="text-sm muted mt-0.5">{e.sub}</p>}
        </div>
        <div className="text-right shrink-0">
          {e.price != null && <p className="text-sm font-semibold tabular">{rupiah(e.price)}</p>}
          <p className="text-xs muted">{e.kind === "plan" ? (e.plan?.done ? "Sudah beres" : "Rencana") : e.status}</p>
        </div>
      </div>
      {actions}
    </div>
  );
  return (
    <li className="slot">
      <span className="slot-time">{hm(e.at)}</span>
      {e.href ? (
        <Link href={e.href} className="block">
          {body}
        </Link>
      ) : (
        body
      )}
    </li>
  );
}

function PlanSheet({ open, onClose, seed, defaultDate }: { open: boolean; onClose: () => void; seed: Partial<Plan> | null; defaultDate: string }) {
  const { addPlan } = useStore();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState("09:00");
  const [budget, setBudget] = useState("");
  const [note, setNote] = useState("");
  const [weekly, setWeekly] = useState(false);
  const [key, setKey] = useState<string | null>(null);
  // Isi ulang form setiap kali sheet dibuka dengan contoh atau tanggal baru (tanpa efek).
  const k = open ? `${seed?.title ?? ""}|${defaultDate}` : null;
  if (k !== key) {
    setKey(k);
    if (open) {
      setTitle(seed?.title ?? "");
      setCategory(seed?.category ?? null);
      setDate(defaultDate);
      setTime(seed?.time ?? "09:00");
      setBudget(seed?.budget ? String(seed.budget) : "");
      setNote(seed?.note ?? "");
      setWeekly(seed?.weekly ?? false);
    }
  }
  return (
    <Sheet open={open} onClose={onClose} label="Tambah rencana" title={<b className="sheet-title">Tambah rencana</b>}>
      <form
        className="sheet-body grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          addPlan({ title: title.trim(), category, date, time: time || null, budget: budget ? Number(budget) : null, note: note.trim() || null, weekly });
          onClose();
        }}
      >
        <Field label="Butuh apa?">
          <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Laundry 5 kg, pindahan kos, servis laptop…" autoFocus />
        </Field>
        <div className="chips-wrap" role="group" aria-label="Kategori">
          {CATEGORIES.map((c) => (
            <button type="button" key={c.code} className="chip chip-sm" aria-pressed={category === c.code} onClick={() => setCategory(category === c.code ? null : c.code)}>
              <CatIcon code={c.code} size={14} /> {c.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tanggal">
            <input type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} required />
          </Field>
          <Field label="Jam">
            <input type="time" className="field" value={time} onChange={(e) => setTime(e.target.value)} />
          </Field>
        </div>
        <Field label="Budget (Rp, opsional)">
          <input className="field tabular" inputMode="numeric" value={budget} onChange={(e) => setBudget(e.target.value.replace(/\D/g, ""))} placeholder="50000" />
        </Field>
        <Field label="Catatan (opsional)">
          <input className="field" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Detail barang, lokasi, preferensi" />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={weekly} onChange={(e) => setWeekly(e.target.checked)} className="h-4 w-4 accent-[var(--brand)]" />
          Ulangi setiap minggu
        </label>
        <button className="cta" disabled={!title.trim()}>
          <CalendarPlus size={18} /> Simpan rencana
        </button>
      </form>
    </Sheet>
  );
}

function RequesterAgenda() {
  const { plans, convs, allServices, togglePlan, removePlan } = useStore();
  const [now] = useState(() => Date.now());
  const days = useMemo(() => weekFrom(now), [now]);
  const [sel, setSel] = useState(days[0]);
  const [sheet, setSheet] = useState<{ seed: Partial<Plan> | null } | null>(null);

  const events = useMemo(() => [...planEvents(plans, days), ...jobEvents(convs, allServices)], [plans, days, convs, allServices]);
  const dots = useMemo(() => {
    const m = new Map<number, number>();
    for (const e of events) m.set(startOfDay(e.at), (m.get(startOfDay(e.at)) ?? 0) + 1);
    return m;
  }, [events]);
  const today = events.filter((e) => startOfDay(e.at) === sel).sort((a, b) => a.at - b.at);
  const week = events.filter((e) => e.at >= days[0] && e.at < days[6] + 86400000);
  const budget = week.filter((e) => e.kind === "plan" && !e.plan?.done).reduce((a, e) => a + (e.price ?? 0), 0);
  const booked = week.filter((e) => e.kind === "job").length;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="h1">Rencana</h1>
          <p>Catat kebutuhan minggu ini, lalu cari penyedianya saat waktunya dekat.</p>
        </div>
        <button className="cta cta-sm" onClick={() => setSheet({ seed: null })}>
          <CalendarPlus size={16} /> Tambah rencana
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-5">
        <div className="stat">
          <span className="text-xs muted">Rencana</span>
          <b>{week.filter((e) => e.kind === "plan").length}</b>
        </div>
        <div className="stat">
          <span className="text-xs muted">Budget</span>
          <b className="!text-[18px] sm:!text-[22px]">{rupiah(budget)}</b>
        </div>
        <div className="stat">
          <span className="text-xs muted">Sudah dipesan</span>
          <b>{booked}</b>
        </div>
      </div>

      <div className="mt-5">
        <WeekStrip days={days} sel={sel} onSel={setSel} dots={dots} />
      </div>

      <section className="mt-5" aria-label="Agenda hari terpilih">
        <h2 className="section-title">{new Date(sel).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" })}</h2>
        {today.length ? (
          <ul className="grid gap-3 mt-3">
            {today.map((e) => (
              <EventCard
                key={e.id}
                e={e}
                actions={
                  e.plan && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {!e.plan.done && (
                        <>
                          <Link className="btn btn-sm" href={e.plan.category ? `/search?cat=${e.plan.category}` : `/search?q=${encodeURIComponent(e.plan.title)}`}>
                            <Search size={14} /> Cari penyedia
                          </Link>
                          <Link className="btn btn-sm" href={`/need/new?text=${encodeURIComponent([e.plan.title, e.plan.note, new Date(e.at).toLocaleDateString("id-ID", { weekday: "long" }) + " " + hm(e.at), e.plan.budget ? `budget ${e.plan.budget / 1000}rb` : null].filter(Boolean).join(", "))}`}>
                            <Megaphone size={14} /> Posting kebutuhan
                          </Link>
                        </>
                      )}
                      <button className="btn btn-sm" onClick={() => togglePlan(e.plan!.id)}>
                        <Check size={14} /> {e.plan.done ? "Batal beres" : "Tandai beres"}
                      </button>
                      <button className="btn btn-sm btn-ghost" onClick={() => removePlan(e.plan!.id)} aria-label={`Hapus rencana ${e.plan.title}`}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )
                }
              />
            ))}
          </ul>
        ) : (
          <div className="mt-3">
            <Empty icon={<ClipboardList size={22} />} title="Belum ada rencana di hari ini">
              Tambah rencana, atau mulai dari contoh di bawah.
            </Empty>
          </div>
        )}
      </section>

      <section className="mt-8" aria-label="Contoh rencana">
        <h2 className="section-title">Mulai dari contoh</h2>
        <div className="chips-wrap mt-3">
          {TEMPLATES.map((t) => (
            <button key={t.title} className="chip" onClick={() => setSheet({ seed: t })}>
              <CatIcon code={t.category} size={15} /> {t.title}
            </button>
          ))}
        </div>
      </section>

      <PlanSheet open={!!sheet} onClose={() => setSheet(null)} seed={sheet?.seed ?? null} defaultDate={dayKey(sel)} />
    </>
  );
}

const LOG_ICON: Record<LogRow["kind"], React.ReactNode> = {
  msg: <MessageCircle size={14} />,
  quote: <HandCoins size={14} />,
  job: <Wrench size={14} />,
  pay: <Wallet size={14} />,
  review: <Star size={14} />,
};

function ProviderAgenda() {
  const { convs, allServices, myProviderServices, reviews, persona } = useStore();
  const [now] = useState(() => Date.now());
  const days = useMemo(() => weekFrom(now), [now]);
  const [sel, setSel] = useState(days[0]);
  const [tab, setTab] = useState<"tasks" | "schedule" | "log">("tasks");

  const tasks = useMemo(() => providerTasks(convs, allServices), [convs, allServices]);
  const events = useMemo(() => [...jobEvents(convs, allServices), ...simBookings(now, persona.providerId)], [convs, allServices, now, persona.providerId]);
  const dots = useMemo(() => {
    const m = new Map<number, number>();
    for (const e of events) m.set(startOfDay(e.at), (m.get(startOfDay(e.at)) ?? 0) + 1);
    return m;
  }, [events]);
  const mine = reviews.filter((r) => r.providerId === persona.providerId);
  const log = useMemo(() => activityLog(convs, allServices, mine), [convs, allServices, mine]);
  const monthStart = new Date(new Date(now).getFullYear(), new Date(now).getMonth(), 1).getTime();
  const doneJobs = convs.filter((c) => c.job && (c.job.status === "done" || c.job.confirmedAt) && (c.job.doneAt ?? 0) >= monthStart);
  const earned = doneJobs.reduce((a, c) => a + (acceptedQuote(c)?.price ?? 0), 0);
  const avg = mine.length ? mine.reduce((a, r) => a + r.stars, 0) / mine.length : null;

  const dow = new Date(sel).getDay();
  const hours = myProviderServices.flatMap((s) => (s.schedule ?? []).filter((x) => x.dow === dow).map((x) => `${x.start.replace(":", ".")}–${x.end.replace(":", ".")}`));
  const dayEvents = events.filter((e) => startOfDay(e.at) === sel).sort((a, b) => a.at - b.at);

  return (
    <>
      <div>
        <h1 className="h1">Agenda kerja</h1>
        <p>Yang perlu kamu kerjakan, jadwal minggu ini, dan catatan aktivitasmu.</p>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-5">
        <div className="stat">
          <span className="text-xs muted">Pendapatan</span>
          <b className="!text-[18px] sm:!text-[22px]">{rupiah(earned)}</b>
        </div>
        <div className="stat">
          <span className="text-xs muted">Selesai</span>
          <b>{doneJobs.length}</b>
        </div>
        <div className="stat">
          <span className="text-xs muted">Rating</span>
          <b>{avg ? `★${avg.toLocaleString("id-ID", { maximumFractionDigits: 1 })}` : "–"}</b>
        </div>
      </div>

      <div className="seg mt-5" role="tablist" aria-label="Bagian agenda">
        {(
          [
            ["tasks", `Tugas${tasks.filter((t) => t.tone === "act").length ? ` (${tasks.filter((t) => t.tone === "act").length})` : ""}`],
            ["schedule", "Jadwal"],
            ["log", "Log"],
          ] as const
        ).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
            {l}
          </button>
        ))}
      </div>

      {tab === "tasks" && (
        <section className="mt-4" aria-label="Tugas">
          {tasks.length ? (
            <ul className="card divide-y divide-[var(--line-2)]">
              {tasks.map((t) => (
                <li key={t.id}>
                  <Link href={t.href} className="row-link">
                    <span className={`row-ico ${t.tone === "act" ? "!bg-[var(--brand-soft)] !text-[var(--brand-ink)] !border-transparent" : ""}`}>{t.tone === "act" ? <CircleDollarSign size={16} /> : <Clock size={16} />}</span>
                    <span className="min-w-0 flex-1">
                      <span className="row-title">{t.text}</span>
                      <span className="row-sub truncate">{t.sub}</span>
                    </span>
                    <ChevronRight size={16} className="muted" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty icon={<BadgeCheck size={22} />} title="Tidak ada tugas tertunda">
              Cek <Link href="/feed" className="link">papan Sekitar</Link> untuk kebutuhan baru di areamu.
            </Empty>
          )}
          <Link href="/feed" className="row-link card mt-3">
            <span className="row-ico">
              <Megaphone size={16} />
            </span>
            <span className="flex-1">
              <span className="row-title">Cari pekerjaan baru di Sekitar</span>
              <span className="row-sub">Kebutuhan warga yang cocok dengan kategori dan areamu</span>
            </span>
            <ChevronRight size={16} className="muted" />
          </Link>
        </section>
      )}

      {tab === "schedule" && (
        <section className="mt-4" aria-label="Jadwal">
          <WeekStrip days={days} sel={sel} onSel={setSel} dots={dots} />
          <p className="text-sm muted mt-4 flex items-center gap-2">
            <Clock size={14} /> {hours.length ? `Jam buka: ${[...new Set(hours)].join(", ")}` : "Libur menurut jadwal layananmu"}
          </p>
          {dayEvents.length ? (
            <ul className="grid gap-3 mt-3">
              {dayEvents.map((e) => (
                <EventCard key={e.id} e={e} />
              ))}
            </ul>
          ) : (
            <div className="mt-3">
              <Empty icon={<ClipboardList size={22} />} title="Belum ada pekerjaan di hari ini" />
            </div>
          )}
          <p className="footnote mt-4">Pekerjaan bertanda 🧪 adalah contoh. Pekerjaan nyata muncul otomatis setelah penawaranmu diterima di chat.</p>
        </section>
      )}

      {tab === "log" && (
        <section className="mt-4" aria-label="Log aktivitas">
          {log.length ? (
            <ul>
              {log.map((r) => (
                <li key={r.id} className="log-row">
                  <span className="log-ico">{LOG_ICON[r.kind]}</span>
                  <span>{r.text}</span>
                  <span className="text-xs muted tabular whitespace-nowrap">
                    {dayKey(r.at) === dayKey(now) ? hm(r.at) : new Date(r.at).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty icon={<ClipboardList size={22} />} title="Belum ada aktivitas">
              Log terisi otomatis saat kamu membalas chat, mengirim penawaran, dan menyelesaikan pekerjaan.
            </Empty>
          )}
          {myProviderServices.length > 0 && (
            <p className="footnote mt-4">
              Layanan aktif: {myProviderServices.map((s) => catLabel(s.category)).join(", ")}
            </p>
          )}
        </section>
      )}
    </>
  );
}

export default function Agenda() {
  const { role } = useStore();
  return <div className="page page-narrow page-head">{role === "provider" ? <ProviderAgenda /> : <RequesterAgenda />}</div>;
}
