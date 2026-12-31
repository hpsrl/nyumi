// POST /api/surat - menyimpan surat baru
// Hasil: { id, kunci, berlaku_sampai }. id untuk link penerima, kunci untuk pengirim membaca balasan.
import { endpoint, Salah, teks, periksaStiker, periksaGambar, periksaLagu } from '../lib/bantuan.js';
import { acak, kodeLink, sidikJari, buatKode } from '../lib/kunci.js';
import { bersihkan } from '../lib/bersih.js';
import { ambil, tambah, unggahFoto, hapusFoto } from '../lib/supabase.js';

const MAKS_PER_JAM = 30; // longgar, karena satu Wi-Fi bisa dipakai banyak orang

// Alamat internet disimpan sebagai sidik jari, lalu ikut terhapus bersama suratnya
async function batasiPembuat(request) {
  const alamat = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  if (!alamat) return null; // di laptop sendiri tidak ada
  const hash = sidikJari(alamat + process.env.SUPABASE_SECRET_KEY);
  const sejamLalu = new Date(Date.now() - 3600000).toISOString();
  const lama = await ambil('surat', { pembuat_hash: `eq.${hash}`, dibuat_pada: `gt.${sejamLalu}`, select: 'id', limit: String(MAKS_PER_JAM) });
  if (lama.length >= MAKS_PER_JAM) throw new Salah(429, 'Terlalu banyak surat dalam satu jam. Coba lagi nanti.');
  return hash;
}

const SUASANA = ['suka', 'maaf', 'terimakasih', 'harapan', 'random'];

export const POST = endpoint(async (data, request) => {
  if (!SUASANA.includes(data.suasana)) throw new Salah(400, 'Suasana tidak dikenali.');
  const kode = teks(data.kode, 'Kode rahasia', 30, false);
  if (kode && kode.length < 4) throw new Salah(400, 'Kode rahasia minimal 4 karakter.');

  const id = kodeLink();
  const kunci = acak(12);
  const surat = {
    id,
    kunci_balasan_hash: sidikJari(kunci),
    untuk: teks(data.untuk, 'Nama penerima', 30),
    dari: teks(data.dari, 'Nama pengirim', 30, false),
    suasana: data.suasana,
    pesan: teks(data.pesan, 'Pesan', 1000, true, false),
    stiker: periksaStiker(data.stiker),
    musik: false,
    ...buatKode(kode),
  };

  const gambar = periksaGambar(surat.stiker, data.gambar);
  // Nomor lagu dititipkan di kolom stiker, jadi tabelnya tidak perlu diubah. Dipisah lagi di api/buka.js
  const lagu = periksaLagu(data.lagu);
  surat.musik = Boolean(lagu);
  if (lagu) surat.stiker.push({ jenis: 'musik', id: lagu });
  surat.pembuat_hash = await batasiPembuat(request);

  const terunggah = [];
  const unggah = async (file) => {
    const nama = `${acak(16)}.${file.akhiran}`;
    await unggahFoto(nama, file);
    terunggah.push(nama);
    return nama;
  };
  let tersimpan;
  try {
    // Diunggah bersamaan supaya cepat. Semuanya ditunggu dulu, baru dicek ada yang gagal atau tidak.
    const hasil = await Promise.allSettled(gambar.map(unggah));
    const gagal = hasil.find((h) => h.status === 'rejected');
    if (gagal) throw gagal.reason;
    // Id sementara diganti dengan nama file yang tersimpan
    const nama = new Map(gambar.map((g, i) => [g.id, hasil[i].value]));
    for (const s of surat.stiker) if (s.jenis === 'gambar') s.id = nama.get(s.id);
    [tersimpan] = await tambah('surat', surat);
  } catch (e) {
    await Promise.allSettled(terunggah.map(hapusFoto)); // jangan tinggalkan file yatim
    throw e;
  }
  await bersihkan(10).catch(console.error); // sekalian buang surat yang sudah lewat 24 jam
  return { id, kunci, berlaku_sampai: tersimpan.berlaku_sampai };
});
