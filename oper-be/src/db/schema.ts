/**
 * Skema database Oper untuk akun, profil penyedia, dan katalog layanan (knowledge base agen).
 * Dijalankan idempoten saat server pertama kali terhubung (CREATE ... IF NOT EXISTS).
 * Kolom daftar memakai jsonb (Neon/Postgres).
 */
export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id            text PRIMARY KEY,
  name          text NOT NULL,
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  role          text NOT NULL DEFAULT 'requester' CHECK (role IN ('requester','provider')),
  area          text NOT NULL DEFAULT 'sekeloa',
  is_demo       boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- Profil kebutuhan peminta (diisi saat daftar, dipakai Agen Cari dan Beranda)
ALTER TABLE users ADD COLUMN IF NOT EXISTS interests jsonb NOT NULL DEFAULT '[]';
ALTER TABLE users ADD COLUMN IF NOT EXISTS pickup_pref boolean;
-- Deskripsi kebutuhan dengan kata-kata sendiri (pelengkap pilihan kategori), dibaca Agen Cari sebagai preferensi.
ALTER TABLE users ADD COLUMN IF NOT EXISTS needs_note text;
-- Lokasi dari peta. Peminta: titik pribadi, hanya untuk menghitung jarak. Penyedia: titik usaha, dibulatkan ±100 m.
ALTER TABLE users ADD COLUMN IF NOT EXISTS lat double precision;
ALTER TABLE users ADD COLUMN IF NOT EXISTS lng double precision;

CREATE TABLE IF NOT EXISTS providers (
  id              text PRIMARY KEY,
  user_id         text UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  name            text NOT NULL,
  base_area       text,
  areas           jsonb NOT NULL DEFAULT '[]',
  reply_min       integer,
  is_open         boolean NOT NULL DEFAULT true,
  verified_by_team boolean NOT NULL DEFAULT false,
  completed       integer NOT NULL DEFAULT 0,
  recommend_yes   integer NOT NULL DEFAULT 0,
  recommend_total integer NOT NULL DEFAULT 0,
  is_seed         boolean NOT NULL DEFAULT false,
  consent_at      timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE providers ADD COLUMN IF NOT EXISTS lat double precision;
ALTER TABLE providers ADD COLUMN IF NOT EXISTS lng double precision;

CREATE TABLE IF NOT EXISTS services (
  id              text PRIMARY KEY,
  provider_id     text NOT NULL REFERENCES providers(id) ON DELETE CASCADE,
  category        text NOT NULL,
  title           text NOT NULL,
  description     text NOT NULL DEFAULT '',
  areas           jsonb NOT NULL DEFAULT '[]',
  route_from      text,
  route_to        text,
  schedule        jsonb,
  pickup          text CHECK (pickup IN ('yes','no','depends')),
  pickup_areas    jsonb NOT NULL DEFAULT '[]',
  terms           text,
  min_order       text,
  extra_fees      jsonb,
  not_served      jsonb NOT NULL DEFAULT '[]',
  payment_methods jsonb NOT NULL DEFAULT '[]',
  aliases         jsonb NOT NULL DEFAULT '[]',
  faq             jsonb NOT NULL DEFAULT '[]',
  field_sources   jsonb NOT NULL DEFAULT '{}',
  search_text     text NOT NULL DEFAULT '',
  status          text NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused')),
  daily_quota     integer,
  is_seed         boolean NOT NULL DEFAULT false,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS services_provider_idx ON services(provider_id);

CREATE TABLE IF NOT EXISTS packages (
  id         serial PRIMARY KEY,
  service_id text NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  pos        integer NOT NULL DEFAULT 0,
  name       text NOT NULL,
  price_min  integer,
  price_max  integer,
  unit       text,
  note       text,
  includes   jsonb NOT NULL DEFAULT '[]',
  lead_time  text
);
CREATE INDEX IF NOT EXISTS packages_service_idx ON packages(service_id);

-- AG-01: hasil ekstraksi balasan penyedia, dikunci hash (model + permintaan + kartu + pesan) supaya tidak dibaca ulang.
CREATE TABLE IF NOT EXISTS offer_extracts (
  key        text PRIMARY KEY,
  result     jsonb NOT NULL,
  engine     text NOT NULL CHECK (engine IN ('card','ai','rules')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Chat live peminta <-> penyedia live (dulu Firestore). updated_at = ms epoch (float8 supaya kembali sebagai angka).
CREATE TABLE IF NOT EXISTS live_convs (
  id           text PRIMARY KEY,
  requester_id text NOT NULL,
  provider_id  text NOT NULL,
  data         jsonb NOT NULL,
  updated_at   double precision NOT NULL
);
CREATE INDEX IF NOT EXISTS live_convs_updated_idx ON live_convs(updated_at);
-- Broadcast kebutuhan peminta. Tayang ke penyedia saat post_at lewat; mingguan menyambung lewat series_id/next_id.
CREATE TABLE IF NOT EXISTS needs (
  id             text PRIMARY KEY,
  series_id      text NOT NULL,
  next_id        text,
  requester_id   text NOT NULL,
  requester_live text NOT NULL,
  requester_name text NOT NULL,
  category       text,
  title          text NOT NULL,
  body           text NOT NULL,
  area           text NOT NULL,
  lat            double precision NOT NULL,
  lng            double precision NOT NULL,
  needed_text    text,
  budget         integer,
  weekly         boolean NOT NULL DEFAULT false,
  post_at        timestamptz NOT NULL,
  status         text NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed','cancelled')),
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS needs_post_idx ON needs(post_at);
CREATE INDEX IF NOT EXISTS needs_series_idx ON needs(series_id);
-- Keputusan penyedia atas satu broadcast (acc manual): ditawari atau dilewati.
CREATE TABLE IF NOT EXISTS need_responses (
  need_id     text NOT NULL,
  provider_id text NOT NULL,
  action      text NOT NULL CHECK (action IN ('offer','skip')),
  price       integer,
  conv_id     text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (need_id, provider_id)
);
-- Sesi agen pencari kerja penyedia: mulai di start_at, berjalan duration_min menit (mingguan: berulang tiap 7 hari).
CREATE TABLE IF NOT EXISTS agent_runs (
  id           text PRIMARY KEY,
  provider_id  text NOT NULL,
  title        text NOT NULL,
  category     text NOT NULL,
  descr        text,
  start_at     timestamptz NOT NULL,
  duration_min integer NOT NULL,
  weekly       boolean NOT NULL DEFAULT false,
  max_km       double precision NOT NULL DEFAULT 5,
  min_budget   integer,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS agent_runs_provider_idx ON agent_runs(provider_id);
-- Epoch reset demo: perangkat lain membuang data lokal saat nilainya berubah.
CREATE TABLE IF NOT EXISTS live_meta (
  key   text PRIMARY KEY,
  value double precision NOT NULL
);
`;
