// Fungsi kecil yang dipakai bersama oleh semua file di folder api/

// Kesalahan yang pesannya boleh dibaca pengguna
export class Salah extends Error {
  constructor(status, pesan) {
    super(pesan);
    this.status = status;
  }
}

export const kirim = (data, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

// Membungkus tiap endpoint: baca JSON, jalankan, tangkap error
export const endpoint = (kerjakan) => async (request) => {
  try {
    let data;
    try {
      data = await request.json();
    } catch {
      throw new Salah(400, 'Data yang dikirim tidak terbaca.');
    }
    if (!data || typeof data !== 'object') throw new Salah(400, 'Data yang dikirim tidak terbaca.');
    return kirim(await kerjakan(data, request));
  } catch (e) {
    if (e instanceof Salah) return kirim({ error: e.message }, e.status);
    console.error(e); // detail hanya muncul di log, tidak dikirim ke pengguna
    return kirim({ error: 'Server sedang bermasalah. Coba lagi sebentar.' }, 500);
  }
};

// Memeriksa isian teks: jenis, wajib atau tidak, dan panjangnya
export function teks(nilai, nama, maks, wajib = true, rapikan = true) {
  if (nilai === undefined || nilai === null) nilai = '';
  if (typeof nilai !== 'string') throw new Salah(400, `${nama} harus berupa teks.`);
  const utuh = nilai.replaceAll('\u0000', '').toWellFormed(); // buang karakter rusak yang ditolak database
  const bersih = rapikan ? utuh.trim() : utuh; // pesan surat dibiarkan utuh, termasuk baris kosongnya
  if (wajib && !bersih.trim()) throw new Salah(400, `${nama} wajib diisi.`);
  if (bersih.length > maks) throw new Salah(400, `${nama} maksimal ${maks} karakter.`);
  return bersih;
}

// Stiker: kita hanya menyimpan jenis, id, dan posisinya (dalam persen), bukan gambarnya
const POLA_ID = {
  nyumi: /^[a-z]{2,20}$/,
  giphy: /^[A-Za-z0-9]{1,40}$/,
  klipy: /^[a-z0-9-]{1,120}$/,
  gambar: /^[a-z0-9]{1,20}$/,
};
export function periksaStiker(daftar = []) {
  if (!Array.isArray(daftar) || daftar.length > 10) throw new Salah(400, 'Stiker maksimal 10.');
  const angka = (n, min, maks, bawaan) =>
    Number.isFinite(n) ? Math.min(maks, Math.max(min, n)) : bawaan;
  return daftar.map((s) => {
    if (typeof s?.id !== 'string' || typeof s.jenis !== 'string' || !Object.hasOwn(POLA_ID, s.jenis) || !POLA_ID[s.jenis].test(s.id)) {
      throw new Salah(400, 'Stiker tidak dikenali.');
    }
    return {
      jenis: s.jenis,
      id: s.id,
      x: angka(s.x, 0, 100, 50),
      y: angka(s.y, 0, 100, 50),
      ukuran: angka(s.ukuran, 10, 80, 30),
      putar: angka(s.putar, -180, 180, 0),
      bingkai: s.jenis === 'gambar' && s.bingkai === true,
    };
  });
}

// Lagu: hanya nomor lagunya di Apple Music, atau kosong
export function periksaLagu(id) {
  if (id === undefined || id === null || id === '') return null;
  if (typeof id !== 'string' || !/^\d{4,15}$/.test(id)) throw new Salah(400, 'Lagunya tidak dikenali.');
  return id;
}

// Foto dikirim sebagai data URL. Jenisnya dicek dari isi file, bukan dari namanya.
export function periksaFoto(dataUrl) {
  if (!dataUrl) return null;
  const cocok = typeof dataUrl === 'string' && dataUrl.match(/^data:image\/[a-z]+;base64,/);
  if (!cocok) throw new Salah(400, 'Foto tidak terbaca.');
  const isi = Buffer.from(dataUrl.slice(cocok[0].length), 'base64');
  if (isi.length > 1024 * 1024) throw new Salah(413, 'Foto terlalu besar setelah dikompres. Coba foto lain.');

  if (isi.subarray(0, 3).toString('hex') === 'ffd8ff') return { isi, tipe: 'image/jpeg', akhiran: 'jpg' };
  if (isi.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return { isi, tipe: 'image/png', akhiran: 'png' };
  if (isi.toString('latin1', 0, 4) === 'RIFF' && isi.toString('latin1', 8, 12) === 'WEBP') {
    return { isi, tipe: 'image/webp', akhiran: 'webp' };
  }
  if (isi.toString('latin1', 0, 4) === 'GIF8') return { isi, tipe: 'image/gif', akhiran: 'gif' };
  throw new Salah(400, 'Gambar harus JPG, PNG, WebP, atau GIF.');
}

// Gambar milik pengguna yang dipakai sebagai stiker: { id sementara: data URL }
export function periksaGambar(stiker, kiriman) {
  const id = [...new Set(stiker.filter((s) => s.jenis === 'gambar').map((s) => s.id))];
  if (stiker.filter((s) => s.bingkai).length > 3) throw new Salah(400, 'Nyumi Instant maksimal 3 foto.');
  return id.map((satu) => {
    const gambar = Object.hasOwn(kiriman || {}, satu) ? periksaFoto(kiriman[satu]) : null;
    if (!gambar) throw new Salah(400, 'Ada gambar yang tidak ikut terkirim. Tempel ulang gambarnya.');
    if (gambar.isi.length > 512 * 1024) throw new Salah(413, 'Gambar stiker terlalu besar.');
    return { id: satu, ...gambar };
  });
}
