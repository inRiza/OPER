"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BadgeCheck, Bot, Play, CalendarClock, CalendarPlus, ChevronRight, CircleDollarSign, ClipboardList, Clock, HandCoins, Megaphone, MessageCircle, Send, Star, Trash2, Wallet, Wrench } from "lucide-react";
import { BANNED, CATEGORIES, areaLabel, catLabel, rupiah, type CategoryCode } from "@oper/be/domain";
import { hasContact } from "@oper/be/kb";
import { durText, useAgentInbox, usePendingOrders, type AgentRun, type RunState } from "@/components/AgentInbox";
import { Select } from "@/components/Select";
import { CatIcon } from "@/components/icons";
import { ConfirmDialog, Empty, Field, Sheet } from "@/components/ui";
import { DAY_SHORT, TEMPLATES, activityLog, dayKey, hm, jobEvents, planEvents, providerTasks, startOfDay, weekFrom, acceptedQuote, type Ev, type LogRow } from "@/lib/agenda";
import { planDue, planStatus, useStore, type Plan } from "@/lib/store";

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
    <div className={`slot-card ${e.kind === "plan" ? "plan" : ""} ${e.plan && planStatus(e.plan) === "posted" ? "opacity-70" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold leading-snug">{e.title}</p>
          {e.sub && <p className="text-sm muted mt-0.5">{e.sub}</p>}
        </div>
        <div className="text-right shrink-0">
          {e.price != null && <p className="text-sm font-semibold tabular">{rupiah(e.price)}</p>}
          <p className="text-xs muted">{e.plan ? (planStatus(e.plan) === "posted" ? "Sudah diposting" : "Terjadwal") : e.status}</p>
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

type PlanInput = Omit<Plan, "id" | "done" | "at" | "status" | "needId" | "postedAt">;
type PlanErrors = Partial<Record<"title" | "category" | "desc" | "date" | "budget" | "note", string>>;

const MAX_AHEAD_DAYS = 60;

/** Validasi rencana: judul, jenis jasa, deskripsi (Jasa lainnya), waktu siaran, budget, catatan. */
function validatePlan(p: PlanInput, now: number): PlanErrors {
  const e: PlanErrors = {};
  const title = p.title.trim();
  if (title.length < 3) e.title = "Judul minimal 3 huruf.";
  else if (title.length > 60) e.title = "Judul maksimal 60 huruf.";
  else if (!/[a-z]/i.test(title)) e.title = "Judul harus berisi kata, bukan hanya angka atau simbol.";
  if (!p.category) e.category = "Pilih jenis jasa.";
  if (p.category === "lainnya") {
    const d = (p.desc ?? "").trim();
    if (d.length < 10) e.desc = "Jelaskan jasanya minimal 10 huruf supaya penyedia paham.";
    else if (d.length > 200) e.desc = "Deskripsi maksimal 200 huruf.";
  }
  const text = [title, p.desc, p.note].filter(Boolean).join(" ");
  if (BANNED.test(text)) e[p.desc && BANNED.test(p.desc) ? "desc" : "title"] = "Jasa ini tidak diizinkan di Oper.";
  if (hasContact(text)) e[p.note && hasContact(p.note) ? "note" : p.desc && hasContact(p.desc) ? "desc" : "title"] = "Jangan cantumkan nomor HP, email, atau akun medsos. Penyedia menghubungimu lewat chat Oper.";
  if (!p.date) e.date = "Pilih tanggal posting.";
  else {
    const due = planDue(p);
    if (Number.isNaN(due)) e.date = "Tanggal atau jam tidak valid.";
    else if (due < now + 5 * 60000) e.date = "Waktu posting minimal 5 menit dari sekarang. Untuk langsung posting, pakai Posting sekarang setelah disimpan.";
    else if (due > now + MAX_AHEAD_DAYS * 86400000) e.date = `Jadwal maksimal ${MAX_AHEAD_DAYS} hari ke depan.`;
  }
  if (p.budget != null) {
    if (p.budget < 5000) e.budget = "Budget minimal Rp5.000, atau kosongkan.";
    else if (p.budget > 50_000_000) e.budget = "Budget maksimal Rp50.000.000.";
  }
  if ((p.note ?? "").length > 200) e.note = "Catatan maksimal 200 huruf.";
  return e;
}

const whenText = (p: Pick<Plan, "date" | "time" | "weekly">) => {
  const d = new Date(planDue(p));
  return `${d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}, ${hm(d.getTime())}${p.weekly ? " (tiap minggu)" : ""}`;
};

const Err = ({ m }: { m?: string }) => (m ? <span className="field-err" role="alert">{m}</span> : null);

function PlanSheet({ open, onClose, seed, defaultDate }: { open: boolean; onClose: () => void; seed: Partial<Plan> | null; defaultDate: string }) {
  const { addPlan, area } = useStore();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [desc, setDesc] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState("09:00");
  const [budget, setBudget] = useState("");
  const [note, setNote] = useState("");
  const [weekly, setWeekly] = useState(false);
  const [tried, setTried] = useState(false);
  const [confirm, setConfirm] = useState<PlanInput | null>(null);
  const [now, setNow] = useState(0);
  const [key, setKey] = useState<string | null>(null);
  // Isi ulang form setiap kali sheet dibuka dengan contoh atau tanggal baru (tanpa efek).
  const k = open ? `${seed?.title ?? ""}|${defaultDate}` : null;
  if (k !== key) {
    setKey(k);
    if (open) {
      setTitle(seed?.title ?? "");
      setCategory(seed?.category ?? null);
      setDesc(seed?.desc ?? "");
      setDate(defaultDate);
      setTime(seed?.time ?? "09:00");
      setBudget(seed?.budget ? String(seed.budget) : "");
      setNote(seed?.note ?? "");
      setWeekly(seed?.weekly ?? false);
      setTried(false);
      setConfirm(null);
    }
  }
  const input: PlanInput = { title: title.trim(), category, desc: category === "lainnya" ? desc.trim() || null : null, date, time: time || "09:00", budget: budget ? Number(budget) : null, note: note.trim() || null, weekly };
  const errs = tried ? validatePlan(input, now) : {};
  const bad = (f: keyof PlanErrors) => (errs[f] ? "is-err" : "");

  return (
    <>
      <Sheet open={open && !confirm} onClose={onClose} label="Jadwalkan kebutuhan" title={<b className="sheet-title">Jadwalkan kebutuhan</b>}>
        <form
          className="sheet-body grid gap-3"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const t = Date.now();
            setNow(t);
            setTried(true);
            if (Object.keys(validatePlan(input, t)).length) return;
            setConfirm(input);
          }}
        >
          <p className="text-sm muted">Pada waktunya, kebutuhan ini otomatis diposting ke penyedia di sekitar {areaLabel(area)}.</p>
          <Field label="Judul">
            <input className={`field ${bad("title")}`} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} placeholder="mis. Laundry 5 kg, pindahan kos, servis laptop" autoFocus />
            <Err m={errs.title} />
          </Field>
          <div>
            <span className="field-label">Jenis jasa</span>
            <div className="chips-wrap" role="group" aria-label="Jenis jasa">
              {CATEGORIES.map((c) => (
                <button type="button" key={c.code} className="chip chip-sm" aria-pressed={category === c.code} onClick={() => setCategory(category === c.code ? null : c.code)}>
                  <CatIcon code={c.code} size={14} /> {c.label}
                </button>
              ))}
            </div>
            <Err m={errs.category} />
          </div>
          {category === "lainnya" && (
            <Field label="Jelaskan jasa yang kamu butuhkan">
              <textarea className={`field min-h-20 resize-none py-2.5 ${bad("desc")}`} rows={3} maxLength={200} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="mis. foto wisuda 1 jam di Sabuga, hasil 50 foto edit" />
              <span className="flex justify-between gap-3">
                <Err m={errs.desc} />
                <span className="ml-auto mt-1 text-[12px] muted tabular-nums">{desc.length}/200</span>
              </span>
            </Field>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Tanggal posting">
              <input type="date" className={`field ${bad("date")}`} value={date} onChange={(e) => setDate(e.target.value)} required />
            </Field>
            <Field label="Jam">
              <input type="time" className={`field ${bad("date")}`} value={time} onChange={(e) => setTime(e.target.value)} required />
            </Field>
          </div>
          <Err m={errs.date} />
          <Field label="Budget (Rp, opsional)">
            <input className={`field tabular ${bad("budget")}`} inputMode="numeric" value={budget} onChange={(e) => setBudget(e.target.value.replace(/\D/g, "").slice(0, 9))} placeholder="50000" />
            <Err m={errs.budget} />
          </Field>
          <Field label="Catatan (opsional)">
            <input className={`field ${bad("note")}`} value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="Detail barang, lokasi, preferensi" />
            <Err m={errs.note} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={weekly} onChange={(e) => setWeekly(e.target.checked)} className="h-4 w-4 accent-[var(--brand)]" />
            Ulangi posting setiap minggu
          </label>
          <button className="sq-btn sq-primary w-full !min-h-12 !text-[15px]">
            <CalendarClock size={18} /> Jadwalkan posting
          </button>
        </form>
      </Sheet>
      <ConfirmDialog
        open={!!confirm}
        title="Jadwalkan posting kebutuhan?"
        confirmLabel="Ya, jadwalkan"
        cancelLabel="Ubah dulu"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm) addPlan(confirm);
          setConfirm(null);
          onClose();
        }}
      >
        {confirm && (
          <>
            <p>Kebutuhan ini akan otomatis diposting ke penyedia di sekitar {areaLabel(area)} pada waktunya, lalu penawaran masuk ke Chat.</p>
            <dl className="plan-sum mt-3">
              <dt>Judul</dt>
              <dd>{confirm.title}</dd>
              <dt>Jenis</dt>
              <dd>{confirm.category === "lainnya" ? `Jasa lainnya: ${confirm.desc}` : catLabel(confirm.category ?? "")}</dd>
              <dt>Diposting</dt>
              <dd>{whenText(confirm)}</dd>
              {confirm.budget != null && (
                <>
                  <dt>Budget</dt>
                  <dd>{rupiah(confirm.budget)}</dd>
                </>
              )}
            </dl>
          </>
        )}
      </ConfirmDialog>
    </>
  );
}

function RequesterAgenda() {
  const { plans, convs, allServices, postPlan, removePlan, area } = useStore();
  const [ask, setAsk] = useState<{ kind: "post" | "delete"; plan: Plan } | null>(null);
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
  const budget = week.filter((e) => e.kind === "plan" && e.plan && planStatus(e.plan) === "scheduled").reduce((a, e) => a + (e.price ?? 0), 0);
  const booked = week.filter((e) => e.kind === "job").length;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="h1">Rencana</h1>
          <p>Jadwalkan kebutuhanmu. Pada waktunya, Oper memposting ke penyedia sekitar dan penawaran masuk ke Chat.</p>
        </div>
        <button className="sq-btn sq-primary" onClick={() => setSheet({ seed: null })}>
          <CalendarPlus size={16} /> Jadwalkan kebutuhan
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
                    <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                      {planStatus(e.plan) === "posted" ? (
                        <Link className="sq-btn mr-auto" href="/chat">
                          <Megaphone size={14} /> Lihat penawaran
                        </Link>
                      ) : (
                        <span className="mr-auto text-[12.5px] muted">
                          {e.plan.postedAt ? "Diposting minggu lalu · " : ""}Otomatis {hm(planDue(e.plan))}
                        </span>
                      )}
                      {planStatus(e.plan) === "scheduled" && (
                        <button className="sq-btn" onClick={() => setAsk({ kind: "post", plan: e.plan! })}>
                          <Send size={14} /> Posting sekarang
                        </button>
                      )}
                      <button className="sq-btn sq-icon sq-del" onClick={() => setAsk({ kind: "delete", plan: e.plan! })} aria-label={`Hapus rencana ${e.plan.title}`}>
                        <Trash2 size={15} />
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
      <ConfirmDialog
        open={!!ask}
        title={ask?.kind === "delete" ? "Hapus rencana ini?" : "Posting kebutuhan sekarang?"}
        confirmLabel={ask?.kind === "delete" ? "Hapus" : "Posting sekarang"}
        tone={ask?.kind === "delete" ? "danger" : "brand"}
        onCancel={() => setAsk(null)}
        onConfirm={() => {
          if (ask?.kind === "delete") removePlan(ask.plan.id);
          else if (ask) postPlan(ask.plan.id, true);
          setAsk(null);
        }}
      >
        {ask?.kind === "delete" ? (
          <p>
            <b>{ask.plan.title}</b> {planStatus(ask.plan) === "scheduled" ? "tidak akan diposting. " : ""}Postingan yang sudah terkirim tetap ada di Sekitar.
          </p>
        ) : ask ? (
          <p>
            <b>{ask.plan.title}</b> langsung diposting ke penyedia di sekitar {areaLabel(area)}.{" "}
            {ask.plan.weekly ? "Jadwal mingguannya tetap berjalan mulai minggu depan." : "Jadwal otomatisnya tidak dipakai lagi."}
          </p>
        ) : null}
      </ConfirmDialog>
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

const DURATIONS = [15, 30, 60, 120, 240, 480, 720];
const KMS = [1, 2, 3, 5, 10];
type RunInput = { category: CategoryCode | null; desc: string; now: boolean; date: string; time: string; durationMin: number; maxKm: number; minBudget: string; weekly: boolean };
type RunErrors = Partial<Record<"category" | "desc" | "date" | "budget", string>>;
const runStart = (f: RunInput) => (f.now ? Date.now() : new Date(`${f.date}T${f.time || "00:00"}`).getTime());

function validateRun(f: RunInput, now: number): RunErrors {
  const e: RunErrors = {};
  if (!f.category) e.category = "Pilih jenis pekerjaan.";
  if (f.category === "lainnya") {
    const d = f.desc.trim();
    if (d.length < 10) e.desc = "Jelaskan pekerjaannya minimal 10 huruf supaya agen tahu yang dicari.";
    else if (d.length > 200) e.desc = "Deskripsi maksimal 200 huruf.";
    else if (BANNED.test(d)) e.desc = "Jasa ini tidak diizinkan di Oper.";
    else if (hasContact(d)) e.desc = "Jangan cantumkan nomor HP, email, atau akun medsos.";
  }
  if (!f.now) {
    const t = runStart(f);
    if (!f.date || Number.isNaN(t)) e.date = "Pilih tanggal dan jam mulai.";
    else if (t < now - 120000) e.date = "Jam mulai sudah lewat. Pilih jam berikutnya, atau centang Mulai sekarang.";
    else if (t > now + MAX_AHEAD_DAYS * 86400000) e.date = `Jadwal maksimal ${MAX_AHEAD_DAYS} hari ke depan.`;
  }
  if (f.minBudget && Number(f.minBudget) < 5000) e.budget = "Budget minimal Rp5.000, atau kosongkan.";
  return e;
}

/** Form jadwal agen pencari kerja: pekerjaan apa, mulai kapan, berapa lama mencari. */
function RunSheet({ open, onClose, defaultDate, startNow = false, onCreate }: { open: boolean; onClose: () => void; defaultDate: string; startNow?: boolean; onCreate: (b: { category: CategoryCode; desc: string | null; startAt: number; durationMin: number; weekly: boolean; maxKm: number; minBudget: number | null }) => Promise<string | null> }) {
  const { myProviderServices, toast } = useStore();
  const blank = (): RunInput => {
    const t = new Date(Date.now() + 5 * 60000);
    t.setMinutes(Math.ceil(t.getMinutes() / 5) * 5, 0, 0);
    return { category: (myProviderServices[0]?.category as CategoryCode) ?? null, desc: "", now: startNow, date: defaultDate, time: `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`, durationMin: 60, maxKm: 5, minBudget: "", weekly: false };
  };
  const [f, setF] = useState<RunInput>(blank);
  const [tried, setTried] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [now, setNow] = useState(0);
  const [err, setErr] = useState<string | null>(null);
  const [key, setKey] = useState<string | null>(null);
  // Isi ulang form setiap kali sheet dibuka (tanpa efek).
  const k = open ? `${defaultDate}|${startNow}` : null;
  if (k !== key) {
    setKey(k);
    if (open) {
      setF(blank());
      setTried(false);
      setConfirm(false);
      setErr(null);
    }
  }
  const errs = tried ? validateRun(f, now) : {};
  const bad = (x: keyof RunErrors) => (errs[x] ? "is-err" : "");
  const mine = new Set(myProviderServices.map((x) => x.category));
  const cats = [...CATEGORIES].sort((a, b) => Number(mine.has(b.code)) - Number(mine.has(a.code)));
  const start = runStart(f);
  const startText = f.now ? "Sekarang" : Number.isNaN(start) ? "–" : `${new Date(start).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" })}, ${hm(start)}`;

  return (
    <>
      <Sheet open={open && !confirm} onClose={onClose} label="Jadwalkan agen" title={<b className="sheet-title">Jadwalkan agen pencari kerja</b>}>
        <form
          className="sheet-body grid gap-3"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const t = Date.now();
            setNow(t);
            setTried(true);
            if (Object.keys(validateRun(f, t)).length) return;
            setErr(null);
            setConfirm(true);
          }}
        >
          <p className="text-sm muted">Mulai di jam yang kamu pilih, agen memeriksa broadcast kebutuhan dari peminta di sekitarmu selama durasinya. Yang cocok masuk ke inbox untuk kamu terima atau lewati.</p>
          <div>
            <span className="field-label">Jenis pekerjaan</span>
            <div className="chips-wrap" role="group" aria-label="Jenis pekerjaan">
              {cats.map((c) => (
                <button type="button" key={c.code} className="chip chip-sm" aria-pressed={f.category === c.code} onClick={() => setF({ ...f, category: c.code as CategoryCode })}>
                  <CatIcon code={c.code} size={14} /> {c.label}
                </button>
              ))}
            </div>
            <Err m={errs.category} />
          </div>
          {f.category === "lainnya" && (
            <Field label="Jelaskan pekerjaan yang dicari">
              <textarea className={`field min-h-20 resize-none py-2.5 ${bad("desc")}`} rows={3} maxLength={200} value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} placeholder="mis. foto wisuda, dokumentasi acara kampus, edit video pendek" />
              <span className="flex justify-between gap-3">
                <Err m={errs.desc} />
                <span className="ml-auto mt-1 text-[12px] muted tabular-nums">{f.desc.length}/200</span>
              </span>
            </Field>
          )}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={f.now} onChange={(e) => setF({ ...f, now: e.target.checked })} className="h-4 w-4 accent-[var(--brand)]" />
            Mulai sekarang
          </label>
          {!f.now && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Tanggal mulai">
                <input type="date" className={`field ${bad("date")}`} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
              </Field>
              <Field label="Jam mulai">
                <input type="time" className={`field ${bad("date")}`} value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} />
              </Field>
            </div>
          )}
          <Err m={errs.date} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="field-label">Lama agen mencari</span>
              <Select<number> label="Lama agen mencari" value={f.durationMin} onChange={(v) => setF({ ...f, durationMin: v })} options={DURATIONS.map((m) => ({ value: m, label: durText(m) }))} />
            </div>
            <div>
              <span className="field-label">Jarak maksimal</span>
              <Select<number> label="Jarak maksimal" value={f.maxKm} onChange={(v) => setF({ ...f, maxKm: v })} options={KMS.map((km) => ({ value: km, label: `${km} km` }))} />
            </div>
          </div>
          <Field label="Budget minimal peminta (Rp, opsional)">
            <input className={`field tabular ${bad("budget")}`} inputMode="numeric" value={f.minBudget} onChange={(e) => setF({ ...f, minBudget: e.target.value.replace(/\D/g, "").slice(0, 8) })} placeholder="mis. 50000" />
            <Err m={errs.budget} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={f.weekly} onChange={(e) => setF({ ...f, weekly: e.target.checked })} className="h-4 w-4 accent-[var(--brand)]" />
            Ulangi setiap minggu di jam yang sama
          </label>
          <button className="sq-btn sq-primary w-full !min-h-12 !text-[15px]">
            <Bot size={18} /> Jadwalkan agen
          </button>
        </form>
      </Sheet>
      <ConfirmDialog
        open={confirm}
        title="Jadwalkan agen pencari kerja?"
        confirmLabel="Ya, jadwalkan"
        cancelLabel="Ubah dulu"
        onCancel={() => setConfirm(false)}
        onConfirm={async () => {
          const e = await onCreate({ category: f.category!, desc: f.category === "lainnya" ? f.desc.trim() : null, startAt: f.now ? Date.now() : start, durationMin: f.durationMin, weekly: f.weekly, maxKm: f.maxKm, minBudget: f.minBudget ? Number(f.minBudget) : null });
          if (e) return setErr(e);
          toast(f.now ? "Agen mulai mencari sekarang" : "Jadwal agen disimpan");
          setConfirm(false);
          onClose();
        }}
      >
        <p>Agen akan mencari broadcast kebutuhan yang cocok, lalu memasukkannya ke inbox-mu. Kamu tetap yang memutuskan.</p>
        <dl className="plan-sum mt-3">
          <dt>Pekerjaan</dt>
          <dd>{f.category === "lainnya" ? `Jasa lainnya: ${f.desc.trim()}` : catLabel(f.category ?? "")}</dd>
          <dt>Mulai</dt>
          <dd>
            {startText}
            {f.weekly ? " (tiap minggu)" : ""}
          </dd>
          <dt>Lama mencari</dt>
          <dd>{durText(f.durationMin)}</dd>
          <dt>Jarak</dt>
          <dd>maks {f.maxKm} km</dd>
          {f.minBudget && (
            <>
              <dt>Budget min</dt>
              <dd>{rupiah(Number(f.minBudget))}</dd>
            </>
          )}
        </dl>
        {err && <p className="field-err mt-2">{err}</p>}
      </ConfirmDialog>
    </>
  );
}

/** Kemunculan sesi agen di rentang waktu (mingguan berulang). */
function runOccurrences(r: AgentRun, from: number, to: number) {
  const out: number[] = [];
  if (!r.weekly) return r.startAt >= from && r.startAt < to ? [r.startAt] : [];
  for (let t = r.startAt; t < to; t += 7 * 86400000) if (t >= from) out.push(t);
  return out;
}

const RUN_STATE: Record<RunState, string> = { scheduled: "Terjadwal", running: "Sedang mencari", done: "Selesai" };

function ProviderAgenda() {
  const { convs, allServices, reviews, persona, myProviderServices } = useStore();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const iv = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(iv);
  }, []);
  const days = useMemo(() => weekFrom(now), [now]);
  const [sel, setSel] = useState(() => startOfDay(Date.now()));
  const inbox = useAgentInbox();
  const runs = useMemo(() => inbox.data?.runs ?? [], [inbox.data]);
  const [tab, setTab] = useState<"tasks" | "log">("tasks");
  const incoming = (inbox.data?.items.length ?? 0) + usePendingOrders().length;
  // /agenda?new=now|later (tombol "Agen pencari kerja" di sidebar) langsung membuka form.
  const router = useRouter();
  const newParam = useSearchParams().get("new");
  const [sheet, setSheet] = useState(false);
  const [startNow, setStartNow] = useState(false);
  const [seenParam, setSeenParam] = useState<string | null>(null);
  if (newParam !== seenParam) {
    setSeenParam(newParam);
    if (newParam) {
      setStartNow(newParam === "now");
      setSheet(true);
    }
  }
  const openSheet = (nowMode: boolean) => (setStartNow(nowMode), setSheet(true));
  const closeSheet = () => {
    setSheet(false);
    if (newParam) router.replace("/agenda", { scroll: false });
  };
  const [ask, setAsk] = useState<{ kind: "start" | "delete"; run: AgentRun } | null>(null);

  const tasks = useMemo(() => providerTasks(convs, allServices), [convs, allServices]);
  const events = useMemo(() => jobEvents(convs, allServices), [convs, allServices]);
  const weekEnd = days[6] + 86400000;
  const runSlots = useMemo(() => runs.flatMap((r) => runOccurrences(r, days[0], weekEnd).map((at) => ({ r, at }))), [runs, days, weekEnd]);
  const dots = useMemo(() => {
    const m = new Map<number, number>();
    for (const at of [...events.map((e) => e.at), ...runSlots.map((x) => x.at)]) m.set(startOfDay(at), (m.get(startOfDay(at)) ?? 0) + 1);
    return m;
  }, [events, runSlots]);
  const mine = reviews.filter((r) => r.providerId === persona.providerId);
  const log = useMemo(() => activityLog(convs, allServices, mine), [convs, allServices, mine]);
  const monthStart = new Date(new Date(now).getFullYear(), new Date(now).getMonth(), 1).getTime();
  const doneJobs = convs.filter((c) => c.job && (c.job.status === "done" || c.job.confirmedAt) && (c.job.doneAt ?? 0) >= monthStart);
  const earned = doneJobs.reduce((a, c) => a + (acceptedQuote(c)?.price ?? 0), 0);
  const avg = mine.length ? mine.reduce((a, r) => a + r.stars, 0) / mine.length : null;
  const found = (r: AgentRun) => inbox.data?.items.filter((x) => x.runTitle === r.title).length ?? 0;

  const dayRuns = runSlots.filter((x) => startOfDay(x.at) === sel);
  const dayEvents = events.filter((e) => startOfDay(e.at) === sel);
  const dayItems = [...dayRuns.map((x) => ({ at: x.at, run: x.r, ev: null as Ev | null })), ...dayEvents.map((e) => ({ at: e.at, run: null as AgentRun | null, ev: e }))].sort((a, b) => a.at - b.at);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="h1">Agenda kerja</h1>
          <p>Jadwalkan agen pencari kerja. Pada jamnya, agen memeriksa kebutuhan peminta di sekitarmu dan yang cocok masuk ke inbox.</p>
        </div>
        <div className="flex gap-2">
          <button className="sq-btn" onClick={() => openSheet(true)}>
            <Play size={15} /> Cari sekarang
          </button>
          <button className="sq-btn sq-primary" onClick={() => openSheet(false)}>
            <CalendarPlus size={16} /> Jadwalkan agen
          </button>
        </div>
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

      <div className="mt-5">
        <WeekStrip days={days} sel={sel} onSel={setSel} dots={dots} />
      </div>

      <section className="mt-5" aria-label="Agenda hari terpilih">
        <h2 className="section-title">{new Date(sel).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" })}</h2>
        {dayItems.length ? (
          <ul className="grid gap-3 mt-3">
            {dayItems.map(({ at, run, ev }) => {
              if (ev) return <EventCard key={ev.id} e={ev} />;
              const r = run!;
              const w = { start: at, end: at + r.durationMin * 60000 };
              const st: RunState = now < w.start ? "scheduled" : now < w.end ? "running" : "done";
              const n = found(r);
              return (
                <li key={`${r.id}-${at}`} className="slot">
                  <span className="slot-time">{hm(at)}</span>
                  <div className={`slot-card plan ${st === "done" ? "opacity-70" : ""}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex items-start gap-2">
                        <CatIcon code={r.category} size={16} />
                        <div className="min-w-0">
                          <p className="font-semibold leading-snug">{r.title}</p>
                          <p className="text-sm muted mt-0.5">
                            Mencari {durText(r.durationMin)} · maks {r.maxKm} km{r.minBudget ? ` · budget ≥ ${rupiah(r.minBudget)}` : ""}
                            {r.weekly ? " · tiap minggu" : ""}
                          </p>
                        </div>
                      </div>
                      <span className={`pill shrink-0 ${st === "running" ? "pill-brand" : ""}`}>{RUN_STATE[st]}</span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                      <span className="mr-auto text-[12.5px] muted">
                        {st === "scheduled" ? `Mulai otomatis ${hm(w.start)}–${hm(w.end)}` : st === "running" ? `Mencari sampai ${hm(w.end)} · ${n} cocok di inbox` : `Selesai ${hm(w.end)}`}
                      </span>
                      {st !== "running" && (
                        <button className="sq-btn" onClick={() => setAsk({ kind: "start", run: r })}>
                          <Play size={14} /> {st === "done" ? "Mulai lagi" : "Mulai sekarang"}
                        </button>
                      )}
                      {st === "running" && (
                        <Link className="sq-btn" href="/inbox">
                          <Bot size={14} /> Lihat inbox
                        </Link>
                      )}
                      <button className="sq-btn sq-icon sq-del" onClick={() => setAsk({ kind: "delete", run: r })} aria-label={`Hapus jadwal ${r.title}`}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-3">
            <Empty icon={<Bot size={22} />} title="Belum ada jadwal agen di hari ini">
              <p className="muted mt-2 mb-4">Pilih pekerjaan yang dicari, jam mulai, dan berapa lama agen mencari.</p>
              <button className="sq-btn sq-primary" onClick={() => openSheet(false)}>
                <CalendarPlus size={16} /> Tambah jadwal pencarian kerja
              </button>
            </Empty>
          </div>
        )}
      </section>

      <div className="seg mt-6" role="tablist" aria-label="Bagian agenda">
        {(
          [
            ["tasks", `Tugas${tasks.filter((t) => t.tone === "act").length ? ` (${tasks.filter((t) => t.tone === "act").length})` : ""}`],
            ["log", "Log"],
          ] as const
        ).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
            {l}
          </button>
        ))}
      </div>

      {incoming > 0 && (
        <Link href="/inbox" className="row-link card mt-4">
          <span className="row-ico">
            <Bot size={16} />
          </span>
          <span className="flex-1">
            <span className="row-title">{incoming} menunggu di Inbox</span>
            <span className="row-sub">Pesanan dan kebutuhan cocok dari agenmu</span>
          </span>
          <ChevronRight size={16} className="muted" />
        </Link>
      )}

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
              Cek <Link href="/inbox" className="link">Inbox</Link> untuk kebutuhan baru dari agenmu.
            </Empty>
          )}
          <Link href="/inbox" className="row-link card mt-3">
            <span className="row-ico">
              <Megaphone size={16} />
            </span>
            <span className="flex-1">
              <span className="row-title">Buka Inbox agen</span>
              <span className="row-sub">Kebutuhan peminta yang cocok dengan jadwal agenmu</span>
            </span>
            <ChevronRight size={16} className="muted" />
          </Link>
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
      <RunSheet open={sheet} onClose={closeSheet} startNow={startNow} defaultDate={dayKey(Math.max(sel, startOfDay(now)))} onCreate={inbox.createRun} />
      <ConfirmDialog
        open={!!ask}
        title={ask?.kind === "delete" ? "Hapus jadwal agen ini?" : "Mulai agen sekarang?"}
        confirmLabel={ask?.kind === "delete" ? "Hapus" : "Mulai sekarang"}
        tone={ask?.kind === "delete" ? "danger" : "brand"}
        onCancel={() => setAsk(null)}
        onConfirm={async () => {
          if (!ask) return;
          const e = ask.kind === "delete" ? await inbox.deleteRun(ask.run.id) : await inbox.startRun(ask.run.id);
          if (!e) setNow(Date.now());
          setAsk(null);
        }}
      >
        {ask?.kind === "delete" ? (
          <p>
            <b>{ask.run.title}</b> berhenti dan tidak dijalankan lagi. Kebutuhan yang sudah masuk inbox tetap ada.
          </p>
        ) : ask ? (
          <p>
            <b>{ask.run.title}</b> langsung memeriksa broadcast yang masih terbuka, lalu terus mencari selama {durText(ask.run.durationMin)}.
            {ask.run.weekly ? " Jadwal mingguannya ikut bergeser ke jam ini." : ""}
          </p>
        ) : null}
      </ConfirmDialog>
    </>
  );
}

export default function Agenda() {
  const { role } = useStore();
  return (
    <div className="page page-narrow page-head">
      {role === "provider" ? (
        <Suspense fallback={<div className="skeleton h-40" />}>
          <ProviderAgenda />
        </Suspense>
      ) : (
        <RequesterAgenda />
      )}
    </div>
  );
}
