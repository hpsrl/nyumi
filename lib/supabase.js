// Semua komunikasi dengan Supabase lewat file ini.
// Kuncinya dibaca dari Environment Variables, tidak pernah ditulis di kode.

async function panggil(jalur, { method = 'GET', body, headers = {} } = {}) {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const kunci = (process.env.SUPABASE_SECRET_KEY || '').trim();
  if (!url || !kunci) throw new Error('SUPABASE_URL atau SUPABASE_SECRET_KEY belum diisi');

  const kepala = { apikey: kunci, ...headers };
  // Kunci model lama (berawalan "eyJ") butuh header tambahan
  if (kunci.startsWith('eyJ')) kepala.Authorization = `Bearer ${kunci}`;

  const jawaban = await fetch(url + jalur, {
    method,
    headers: kepala,
    body,
    signal: AbortSignal.timeout(9000),
  });
  const teks = await jawaban.text();
  if (!jawaban.ok) throw new Error(`Supabase ${jawaban.status}: ${teks.slice(0, 300)}`);
  return teks ? JSON.parse(teks) : null;
}

const JSON_KEPALA = { 'Content-Type': 'application/json', Prefer: 'return=representation' };

// --- Tabel ---
export const ambil = (tabel, filter) =>
  panggil(`/rest/v1/${tabel}?${new URLSearchParams(filter)}`);

export const tambah = (tabel, data) =>
  panggil(`/rest/v1/${tabel}`, { method: 'POST', headers: JSON_KEPALA, body: JSON.stringify(data) });

export const hapus = (tabel, filter) =>
  panggil(`/rest/v1/${tabel}?${new URLSearchParams(filter)}`, { method: 'DELETE' });

// Mengembalikan daftar baris yang benar-benar berubah
export const ubah = (tabel, filter, data) =>
  panggil(`/rest/v1/${tabel}?${new URLSearchParams(filter)}`, {
    method: 'PATCH', headers: JSON_KEPALA, body: JSON.stringify(data),
  });

// --- Foto ---
export const unggahFoto = (nama, foto) =>
  panggil(`/storage/v1/object/foto/${nama}`, {
    method: 'POST', headers: { 'Content-Type': foto.tipe }, body: foto.isi,
  });

export const hapusFoto = (nama) =>
  panggil(`/storage/v1/object/foto/${nama}`, { method: 'DELETE' });

// Link foto sementara yang hangus setelah 1 jam
export async function linkFoto(nama) {
  const hasil = await panggil(`/storage/v1/object/sign/foto/${nama}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ expiresIn: 3600 }),
  });
  return process.env.SUPABASE_URL.trim().replace(/\/+$/, '') + '/storage/v1' + hasil.signedURL;
}

export const cekBucket = () => panggil('/storage/v1/bucket/foto');
