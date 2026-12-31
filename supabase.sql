-- Jalankan sekali di Supabase: SQL Editor > New query > tempel semua > Run.
-- Aman dijalankan ulang.

-- Tabel surat: satu baris = satu surat
create table if not exists public.surat (
  id                 text primary key,             -- kode acak di link penerima
  kunci_balasan_hash text not null unique,         -- sidik jari kunci milik pengirim
  untuk              text not null check (char_length(untuk) between 1 and 30),
  dari               text not null default '' check (char_length(dari) <= 30),
  suasana            text not null check (suasana in ('suka', 'maaf', 'terimakasih', 'harapan', 'random')),
  pesan              text not null check (char_length(pesan) between 1 and 1000),
  foto               text,                         -- tidak dipakai lagi, gambar kini tercatat di kolom stiker
  stiker             jsonb not null default '[]',  -- jenis, id, dan posisi stiker
  musik              boolean not null default false,
  kode_hash          text,                         -- kosong = surat tanpa kode rahasia
  kode_garam         text,
  percobaan          int not null default 0,       -- jumlah salah tebak kode
  dikunci_sampai     timestamptz,
  dibuat_pada        timestamptz not null default now()
);
-- untuk tabel yang dibuat sebelum ada tema Random
alter table public.surat drop constraint if exists surat_suasana_check;
alter table public.surat add constraint surat_suasana_check check (suasana in ('suka', 'maaf', 'terimakasih', 'harapan', 'random'));
alter table public.surat add column if not exists berlaku_sampai timestamptz not null default now() + interval '24 hours';
alter table public.surat add column if not exists dibuka_pada timestamptz;  -- pertama kali dibuka penerima
alter table public.surat add column if not exists pembuat_hash text;        -- sidik jari alamat internet, untuk membatasi jumlah
create index if not exists surat_berlaku_sampai_idx on public.surat (berlaku_sampai);

-- Tabel balasan: satu surat bisa punya beberapa balasan
create table if not exists public.balasan (
  id          bigint generated always as identity primary key,
  surat_id    text not null references public.surat (id) on delete cascade,
  pesan       text not null check (char_length(pesan) between 1 and 500),
  dibuat_pada timestamptz not null default now()
);
create index if not exists balasan_surat_id_idx on public.balasan (surat_id);

-- Keamanan: publik tidak bisa menyentuh tabel. Hanya backend kita yang bisa.
alter table public.surat enable row level security;
alter table public.balasan enable row level security;
revoke all on public.surat, public.balasan from anon, authenticated;
grant select, insert, update, delete on public.surat, public.balasan to service_role;

-- Tempat foto: privat, maksimal 1 MB (sudah dikompres), hanya gambar
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto', 'foto', false, 1048576, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
