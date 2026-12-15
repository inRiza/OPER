"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { CalendarX, Camera, Eye, EyeOff, Grid3x3, ImagePlus, Pause, Pencil, Pin, Play, Plus, Star, Store, Trash2, UserRound, X } from "lucide-react";
import { AREAS, areaShort, catLabel, rupiah, timeAgo, type AreaCode } from "@oper/be/domain";
import { priceFrom, provider, type Pkg, type Service } from "@oper/be/seed";
import { CatIcon } from "@/components/icons";
import { Photo } from "@/components/Photo";
import { Avatar, BackLink, Empty, Field, Sheet, cleanTitle } from "@/components/ui";
import { seedReviews } from "@/lib/portfolio";
import { todayKey, useStore } from "@/lib/store";
import { compressImage, gallery } from "@/lib/workshots";

type Tab = "services" | "work" | "profile" | "reviews";

export default function ManagePage() {
  const { myProviderId, myProviderServices, isPaused, persona, reviews, profiles } = useStore();
  const [tab, setTab] = useState<Tab>("services");
  const p = provider(myProviderId);
  const name = myProviderId === "me" ? persona.name : p.name;
  const all = useMemo(() => [...reviews.filter((r) => r.providerId === myProviderId), ...seedReviews(myProviderId)], [reviews, myProviderId]);
  const active = myProviderServices.filter((s) => !isPaused(s.id)).length;

  const TABS: [Tab, React.ReactNode, string][] = [
    ["services", <Store key="i" size={16} />, "Jasa"],
    ["work", <Grid3x3 key="i" size={16} />, "Hasil kerja"],
    ["profile", <UserRound key="i" size={16} />, "Profil"],
    ["reviews", <Star key="i" size={16} />, `Ulasan (${all.length})`],
  ];

  return (
    <div className="page page-narrow">
      <BackLink href="/me" />
      <header className="manage-head card pad">
        <Avatar name={name} size={56} />
        <div className="min-w-0 flex-1">
          <h1 className="h2 truncate">{name}</h1>
          <p className="text-sm muted">
            {active} jasa aktif · {p.completed} pekerjaan selesai{profiles[myProviderId]?.bio ? "" : " · bio belum diisi"}
          </p>
        </div>
        <Link href={`/p/${myProviderId}`} className="btn btn-sm manage-view">
          <Eye size={15} /> Lihat sebagai tetangga
        </Link>
      </header>

      <div className="ig-tabs manage-tabs mt-4" role="tablist" aria-label="Kelola halaman">
        {TABS.map(([k, icon, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
            {icon} <span>{label}</span>
          </button>
        ))}
      </div>

      {tab === "services" && <ServicesTab />}
      {tab === "work" && <WorkTab />}
      {tab === "profile" && <ProfileTab />}
      {tab === "reviews" && <ReviewsTab />}
    </div>
  );
}

/* ---------- Jasa ---------- */

function ServicesTab() {
  const { myProviderServices, isPaused, isFull, patchService, toast } = useStore();
  const [edit, setEdit] = useState<Service | null>(null);
  const [del, setDel] = useState<Service | null>(null);

  return (
    <section className="mt-4 grid gap-3">
      <div className="flex items-center gap-2">
        <p className="text-sm muted flex-1">Jasa yang dijeda tidak muncul di pencarian, tapi chat dan pesanan lama tetap jalan.</p>
        <Link href="/me/services/new" className="cta cta-sm">
          <Plus size={15} /> Tambah jasa
        </Link>
      </div>
      {myProviderServices.length === 0 && (
        <Empty icon={<Store size={24} />} title="Belum ada jasa">
          Tambah jasa pertamamu. Ceritakan saja, AI menyiapkan profilnya.
        </Empty>
      )}
      {myProviderServices.map((s) => {
        const paused = isPaused(s.id);
        const full = isFull(s.id);
        const from = priceFrom(s);
        return (
          <article key={s.id} className={`card pad manage-svc${paused ? " paused" : ""}`}>
            <div className="flex items-start gap-3">
              <span className="row-ico">
                <CatIcon code={s.category} size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <Link href={`/s/${s.id}`} className="font-semibold hover:underline">
                  {cleanTitle(s.title)}
                </Link>
                <p className="text-sm muted">
                  {catLabel(s.category)} · {s.areas.map(areaShort).join(", ")} · {from != null ? `mulai ${rupiah(from)}` : "tarif tidak disebut"}
                </p>
              </div>
              <span className={`pill ${paused ? "" : full ? "pill-warning" : "pill-brand"}`}>{paused ? "Dijeda" : full ? "Penuh hari ini" : "Aktif"}</span>
            </div>
            <div className="manage-actions">
              <button className="btn btn-sm" onClick={() => setEdit(s)}>
                <Pencil size={14} /> Edit
              </button>
              <button
                className="btn btn-sm"
                onClick={() => {
                  patchService(s.id, { paused: !paused });
                  toast(paused ? "Jasa aktif lagi di pencarian" : "Jasa dijeda, tidak muncul di pencarian");
                }}
              >
                {paused ? <Play size={14} /> : <Pause size={14} />} {paused ? "Aktifkan" : "Jeda"}
              </button>
              {!paused && (
                <button
                  className="btn btn-sm"
                  aria-pressed={full}
                  onClick={() => {
                    patchService(s.id, { fullOn: full ? undefined : todayKey() });
                    toast(full ? "Bisa dipesan lagi hari ini" : "Ditandai penuh hari ini. Besok otomatis buka lagi.");
                  }}
                >
                  <CalendarX size={14} /> {full ? "Buka lagi hari ini" : "Penuh hari ini"}
                </button>
              )}
              <button className="btn btn-sm btn-ghost text-[var(--danger,#b42318)]" onClick={() => setDel(s)}>
                <Trash2 size={14} /> Hapus
              </button>
            </div>
          </article>
        );
      })}

      <Sheet open={!!edit} onClose={() => setEdit(null)} label="Edit jasa" title={<b className="sheet-title">Edit jasa</b>}>
        {edit && <ServiceEditor key={edit.id} s={edit} onDone={() => setEdit(null)} />}
      </Sheet>
      <Sheet open={!!del} onClose={() => setDel(null)} label="Hapus jasa" title={<b className="sheet-title">Hapus jasa ini?</b>}>
        {del && (
          <div className="sheet-body grid gap-3">
            <p className="text-sm">
              <b>{cleanTitle(del.title)}</b> akan hilang dari profil dan pencarian. Kalau cuma mau libur sementara, pakai <b>Jeda</b>.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button className="btn" onClick={() => setDel(null)}>
                Batal
              </button>
              <button
                className="cta"
                onClick={() => {
                  patchService(del.id, { removed: true });
                  toast("Jasa dihapus");
                  setDel(null);
                }}
              >
                <Trash2 size={15} /> Hapus
              </button>
            </div>
          </div>
        )}
      </Sheet>
    </section>
  );
}

function ServiceEditor({ s, onDone }: { s: Service; onDone: () => void }) {
  const { patchService, toast } = useStore();
  const [title, setTitle] = useState(s.title);
  const [desc, setDesc] = useState(s.description);
  const [areas, setAreas] = useState<AreaCode[]>(s.areas);
  const [pickup, setPickup] = useState(!!s.pickup);
  const [terms, setTerms] = useState(s.terms ?? "");
  const [pkgs, setPkgs] = useState<Pkg[]>(s.packages.length ? s.packages : [{ name: "", priceMin: null, unit: null }]);
  const setPkg = (i: number, patch: Partial<Pkg>) => setPkgs((cur) => cur.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const ok = title.trim().length >= 4 && areas.length > 0;

  return (
    <form
      className="sheet-body grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!ok) return;
        patchService(s.id, {
          title: title.trim(),
          description: desc.trim(),
          areas,
          pickup,
          terms: terms.trim() || null,
          packages: pkgs.filter((x) => x.name.trim()).map((x) => ({ ...x, name: x.name.trim(), unit: x.unit?.trim() || null })),
        });
        toast("Perubahan jasa disimpan");
        onDone();
      }}
    >
      <Field label="Judul jasa">
        <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} />
      </Field>
      <Field label="Deskripsi">
        <textarea className="field" rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={400} />
      </Field>
      <div>
        <span className="field-label">Paket &amp; tarif</span>
        <div className="grid gap-2">
          {pkgs.map((x, i) => (
            <div key={i} className="pkg-row">
              <input className="field field-sm" placeholder="Nama paket" value={x.name} onChange={(e) => setPkg(i, { name: e.target.value })} aria-label="Nama paket" />
              <input
                className="field field-sm"
                inputMode="numeric"
                placeholder="Harga"
                value={x.priceMin ?? ""}
                onChange={(e) => setPkg(i, { priceMin: e.target.value ? Number(e.target.value.replace(/\D/g, "")) : null })}
                aria-label="Harga mulai"
              />
              <input className="field field-sm" placeholder="/kg" value={x.unit ?? ""} onChange={(e) => setPkg(i, { unit: e.target.value })} aria-label="Satuan" />
              <button type="button" className="icon-btn" aria-label="Hapus paket" onClick={() => setPkgs((cur) => cur.filter((_, j) => j !== i))}>
                <X size={15} />
              </button>
            </div>
          ))}
          <button type="button" className="btn btn-sm btn-ghost justify-self-start" onClick={() => setPkgs((cur) => [...cur, { name: "", priceMin: null, unit: null }])}>
            <Plus size={14} /> Tambah paket
          </button>
        </div>
      </div>
      <div>
        <span className="field-label">Area layanan</span>
        <div className="chips-wrap">
          {AREAS.map((a) => (
            <button
              type="button"
              key={a.code}
              className="chip chip-sm"
              aria-pressed={areas.includes(a.code as AreaCode)}
              onClick={() => setAreas((cur) => (cur.includes(a.code as AreaCode) ? cur.filter((x) => x !== a.code) : [...cur, a.code as AreaCode]))}
            >
              {areaShort(a.code)}
            </button>
          ))}
        </div>
      </div>
      <label className="row-link !px-0">
        <span className="flex-1">
          <b className="row-title">Bisa antar-jemput</b>
          <span className="row-sub">Tampil sebagai label Antar-jemput di kartu jasa</span>
        </span>
        <button type="button" className="switch" role="switch" aria-checked={pickup} aria-label="Bisa antar-jemput" onClick={() => setPickup(!pickup)} />
      </label>
      <Field label="Ketentuan (opsional)">
        <input className="field" value={terms} onChange={(e) => setTerms(e.target.value)} placeholder="Minimal 3 kg, bayar setelah selesai" maxLength={160} />
      </Field>
      <button className="cta" disabled={!ok}>
        Simpan perubahan
      </button>
    </form>
  );
}

/* ---------- Hasil kerja ---------- */

function WorkTab() {
  const { myProviderId, myProviderServices, allServices, shots, profiles, addShot, removeShot, editProfile, allConvs, toast } = useStore();
  const profile = profiles[myProviderId];
  const items = gallery(myProviderId, allServices, shots, profile);
  const pinned = profile?.pinned ?? [];
  const fileRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<{ img: string; caption: string; serviceId: string | null; convId: string | null } | null>(null);
  const [busy, setBusy] = useState(false);

  const doneJobs = allConvs.filter((c) => c.myRole === "provider" && c.job?.status === "done" && !shots.some((s) => s.convId === c.id));

  const pickFile = (convId: string | null, serviceId: string | null) => {
    if (!fileRef.current) return;
    fileRef.current.dataset.conv = convId ?? "";
    fileRef.current.dataset.svc = serviceId ?? "";
    fileRef.current.click();
  };

  const togglePin = (id: string) => {
    const next = pinned.includes(id) ? pinned.filter((x) => x !== id) : [...pinned, id].slice(-3);
    editProfile(myProviderId, { pinned: next });
  };

  return (
    <section className="mt-4 grid gap-4">
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          const el = e.currentTarget;
          el.value = "";
          if (!f) return;
          setBusy(true);
          try {
            const img = await compressImage(f);
            setDraft({ img, caption: "", serviceId: el.dataset.svc || myProviderServices[0]?.id || null, convId: el.dataset.conv || null });
          } catch {
            toast("Foto tidak bisa dibaca, coba foto lain");
          } finally {
            setBusy(false);
          }
        }}
      />

      <div className="upload-cta">
        <span className="row-ico !w-11 !h-11">
          <Camera size={20} />
        </span>
        <span className="flex-1 min-w-0">
          <b className="row-title">Tunjukkan hasil kerjamu</b>
          <span className="row-sub">Foto sebelum–sesudah paling meyakinkan. Sematkan 3 terbaik supaya tampil paling depan.</span>
        </span>
        <button className="cta cta-sm" onClick={() => pickFile(null, null)} disabled={busy}>
          <ImagePlus size={15} /> {busy ? "Memproses…" : "Unggah foto"}
        </button>
      </div>

      {doneJobs.length > 0 && (
        <div className="card pad grid gap-2">
          <b className="text-sm">Pekerjaan selesai yang belum ada buktinya</b>
          {doneJobs.slice(0, 3).map((c) => (
            <div key={c.id} className="flex items-center gap-2 text-sm">
              <span className="flex-1 min-w-0 truncate">
                {c.otherName} · {allServices.find((s) => s.id === c.serviceId)?.title ?? "pekerjaan"}
              </span>
              <button className="btn btn-sm" onClick={() => pickFile(c.id, c.serviceId)}>
                <Camera size={14} /> Tambah bukti
              </button>
            </div>
          ))}
          <p className="text-xs muted">Foto yang terhubung ke pekerjaan diberi label &ldquo;Dari pekerjaan di Oper&rdquo; di profilmu.</p>
        </div>
      )}

      <div className="flex items-center gap-2 text-sm">
        <span className="muted flex-1">{items.length} foto · disematkan {pinned.length}/3</span>
        <button className="link" onClick={() => editProfile(myProviderId, { hideSamples: !profile?.hideSamples })}>
          {profile?.hideSamples ? <Eye size={14} /> : <EyeOff size={14} />} {profile?.hideSamples ? "Tampilkan foto contoh" : "Sembunyikan foto contoh"}
        </button>
      </div>

      {items.length === 0 ? (
        <Empty icon={<Camera size={24} />} title="Belum ada foto">
          Unggah foto hasil kerja pertamamu.
        </Empty>
      ) : (
        <div className="ig-grid manage-grid">
          {items.map((x) => (
            <div key={x.id} className="ig-tile has-photo">
              <Photo src={x.photo} alt={x.caption} />
              <span className={`shot-badge ${x.kind}`}>{x.kind === "sample" ? "contoh" : x.kind === "job" ? "dari pekerjaan" : "unggahan"}</span>
              <div className="shot-tools">
                <button className={`icon-btn icon-btn-sm${x.pinned ? " on" : ""}`} aria-pressed={x.pinned} aria-label={x.pinned ? "Lepas sematan" : "Sematkan di depan"} onClick={() => togglePin(x.id)}>
                  <Pin size={14} />
                </button>
                {x.kind !== "sample" && (
                  <button className="icon-btn icon-btn-sm" aria-label="Hapus foto" onClick={() => (removeShot(x.id), toast("Foto dihapus"))}>
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
              <span className="ig-cap">
                <b>{x.caption}</b>
                <small>{x.daysAgo ? `${x.daysAgo} hari lalu` : "hari ini"}</small>
              </span>
            </div>
          ))}
        </div>
      )}

      <Sheet open={!!draft} onClose={() => setDraft(null)} label="Tambah foto hasil kerja" title={<b className="sheet-title">Tambah foto hasil kerja</b>}>
        {draft && (
          <form
            className="sheet-body grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!draft.caption.trim()) return;
              const id = addShot({ providerId: myProviderId, serviceId: draft.serviceId, convId: draft.convId, caption: draft.caption.trim(), img: draft.img });
              if (pinned.length < 3) editProfile(myProviderId, { pinned: [...pinned, id] });
              toast("Foto masuk ke profilmu");
              setDraft(null);
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={draft.img} alt="Pratinjau foto" className="draft-img" />
            <Field label="Keterangan singkat">
              <input className="field" autoFocus value={draft.caption} onChange={(e) => setDraft({ ...draft, caption: e.target.value })} placeholder="Bed cover 2 set, wangi, kering 1 hari" maxLength={60} />
            </Field>
            {myProviderServices.length > 1 && (
              <Field label="Untuk jasa">
                <select className="field" value={draft.serviceId ?? ""} onChange={(e) => setDraft({ ...draft, serviceId: e.target.value || null })}>
                  {myProviderServices.map((s) => (
                    <option key={s.id} value={s.id}>
                      {cleanTitle(s.title)}
                    </option>
                  ))}
                </select>
              </Field>
            )}
            {draft.convId && <p className="text-xs text-[var(--success)]">Terhubung ke pekerjaan selesai di Oper.</p>}
            <button className="cta" disabled={!draft.caption.trim()}>
              Simpan ke profil
            </button>
          </form>
        )}
      </Sheet>
    </section>
  );
}

/* ---------- Profil ---------- */

function ProfileTab() {
  const { myProviderId, profiles, editProfile, toast } = useStore();
  const p = provider(myProviderId);
  const cur = profiles[myProviderId];
  const [bio, setBio] = useState(cur?.bio ?? "");
  const [reply, setReply] = useState<number | null>(cur?.replyMin !== undefined ? cur.replyMin : p.replyMin);

  return (
    <form
      className="mt-4 card pad grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        editProfile(myProviderId, { bio: bio.trim(), replyMin: reply });
        toast("Profil disimpan");
      }}
    >
      <Field label="Tentang kamu">
        <textarea
          className="field"
          rows={4}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={280}
          placeholder="Contoh: Laundry rumahan di Cisitu sejak 2019. Pakai deterjen hipoalergenik, bisa jemput di kos sekitar Sekeloa."
        />
      </Field>
      <p className="text-xs muted -mt-2">{bio.length}/280 · tampil di bawah namamu di profil penyedia</p>
      <Field label="Biasanya membalas chat dalam">
        <select className="field" value={reply ?? ""} onChange={(e) => setReply(e.target.value ? Number(e.target.value) : null)}>
          <option value="">Tidak ditampilkan</option>
          {[5, 15, 30, 60, 180].map((m) => (
            <option key={m} value={m}>
              ±{m < 60 ? `${m} menit` : `${m / 60} jam`}
            </option>
          ))}
        </select>
      </Field>
      <button className="cta">Simpan profil</button>
    </form>
  );
}

/* ---------- Ulasan ---------- */

function ReviewsTab() {
  const { myProviderId, reviews, replies, replyReview, toast } = useStore();
  const all = useMemo(() => [...reviews.filter((r) => r.providerId === myProviderId), ...seedReviews(myProviderId)], [reviews, myProviderId]);
  const [open, setOpen] = useState<string | null>(null);
  const [text, setText] = useState("");

  if (!all.length)
    return (
      <div className="mt-4">
        <Empty icon={<Star size={24} />} title="Belum ada ulasan">
          Ulasan muncul setelah peminta mengonfirmasi pekerjaan selesai.
        </Empty>
      </div>
    );

  return (
    <section className="mt-4 grid gap-2">
      {all.map((r) => (
        <article key={r.id} className="card pad">
          <div className="flex items-center gap-2">
            <Avatar name={r.by} size={28} />
            <b className="text-sm">{r.by}</b>
            <span className="review-stars" aria-label={`${r.stars} bintang`}>
              {"★".repeat(r.stars)}
              <span className="muted">{"★".repeat(5 - r.stars)}</span>
            </span>
            <span className="ml-auto text-xs muted">{timeAgo(r.at)} lalu</span>
          </div>
          {r.comment && <p className="text-sm mt-2">{r.comment}</p>}
          {replies[r.id] && open !== r.id && (
            <div className="review-reply">
              <b>Balasanmu</b>
              <p>{replies[r.id]}</p>
            </div>
          )}
          {open === r.id ? (
            <form
              className="mt-2 grid gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                replyReview(r.id, text.trim());
                toast(text.trim() ? "Balasan terkirim" : "Balasan dihapus");
                setOpen(null);
              }}
            >
              <textarea className="field" rows={2} autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="Terima kasih kak, ditunggu order berikutnya!" maxLength={240} />
              <div className="flex justify-end gap-2">
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => setOpen(null)}>
                  Batal
                </button>
                <button className="cta cta-sm">Kirim balasan</button>
              </div>
            </form>
          ) : (
            <button
              className="link mt-2 text-sm"
              onClick={() => {
                setOpen(r.id);
                setText(replies[r.id] ?? "");
              }}
            >
              {replies[r.id] ? "Ubah balasan" : "Balas ulasan"}
            </button>
          )}
        </article>
      ))}
    </section>
  );
}
