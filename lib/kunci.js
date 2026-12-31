// Kode acak untuk link, dan pengaman kode rahasia
import { createHash, randomBytes, randomInt, scryptSync, timingSafeEqual } from 'node:crypto';
import { ambil, ubah } from './supabase.js';
import { Salah } from './bantuan.js';

const MAKS_SALAH = 5;
const LAMA_KUNCI_MENIT = 15;

export const acak = (byte) => randomBytes(byte).toString('base64url');
// Kode link surat: 8 huruf/angka, tanpa yang mudah tertukar (0/O, 1/l/I). Sekitar 97 triliun kemungkinan.
const HURUF = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const kodeLink = () => Array.from({ length: 8 }, () => HURUF[randomInt(HURUF.length)]).join('');
export const sidikJari = (teks) => createHash('sha256').update(teks).digest('hex');

// "Kucing " dan "kucing" dianggap sama
const hashKode = (kode, garam) => scryptSync(kode.trim().toLowerCase(), garam, 32);

// Kode rahasia tidak disimpan apa adanya, hanya hasil hash-nya
export function buatKode(kode) {
  if (!kode) return { kode_hash: null, kode_garam: null };
  const garam = acak(16);
  return { kode_hash: hashKode(kode, garam).toString('hex'), kode_garam: garam };
}

export async function cariSurat(id) {
  const hilang = new Salah(404, 'Surat ini tidak ada atau sudah hilang. Surat Nyumi hanya bertahan 24 jam.');
  if (typeof id !== 'string' || !/^[A-Za-z0-9]{8}$/.test(id)) throw hilang;
  const [surat] = await ambil('surat', { id: `eq.${id}`, berlaku_sampai: `gt.${new Date().toISOString()}`, select: '*' });
  if (!surat) throw hilang;
  return surat;
}

// Melempar error kalau kodenya salah. Lima kali salah = terkunci 15 menit.
export async function periksaKode(surat, kode) {
  if (!surat.kode_hash) return;
  if (typeof kode !== 'string' || !kode.trim()) throw new Salah(401, 'Surat ini butuh kode rahasia.');
  if (kode.length > 30) throw new Salah(401, 'Kode rahasianya salah.');
  if (surat.dikunci_sampai && new Date(surat.dikunci_sampai) > new Date()) {
    throw new Salah(429, 'Terlalu banyak salah tebak. Coba lagi nanti.');
  }

  // Catat percobaan SEBELUM mengecek kode. Filter "percobaan" memastikan
  // tebakan yang dikirim bersamaan tidak bisa lolos dari hitungan.
  const ke = surat.percobaan + 1;
  const habis = ke % MAKS_SALAH === 0; // tiap kelipatan 5
  const berubah = await ubah('surat', { id: `eq.${surat.id}`, percobaan: `eq.${surat.percobaan}` }, {
    percobaan: ke,
    ...(habis && { dikunci_sampai: new Date(Date.now() + LAMA_KUNCI_MENIT * 60000).toISOString() }),
  });
  if (!berubah.length) throw new Salah(429, 'Terlalu cepat. Coba sekali lagi.');

  const benar = timingSafeEqual(hashKode(kode, surat.kode_garam), Buffer.from(surat.kode_hash, 'hex'));
  if (!benar) {
    if (habis) throw new Salah(429, `Terlalu banyak salah tebak. Coba lagi ${LAMA_KUNCI_MENIT} menit lagi.`);
    throw new Salah(401, `Kode rahasianya salah. Sisa ${MAKS_SALAH - (ke % MAKS_SALAH)} percobaan.`);
  }
  await ubah('surat', { id: `eq.${surat.id}` }, { percobaan: 0, dikunci_sampai: null });
}
