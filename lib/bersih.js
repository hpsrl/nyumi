// Menghapus surat yang sudah lewat 24 jam, beserta foto dan balasannya
import { ambil, hapus, hapusFoto } from './supabase.js';

export async function bersihkan(maks = 50) {
  const lama = await ambil('surat', {
    berlaku_sampai: `lt.${new Date().toISOString()}`, select: 'id,stiker', order: 'berlaku_sampai.asc', limit: String(maks),
  });
  const hasil = await Promise.allSettled(lama.map(async ({ id, stiker }) => {
    // Foto dulu. Kalau gagal, barisnya dibiarkan supaya dicoba lagi nanti.
    const file = new Set(stiker.filter((s) => s.jenis === 'gambar').map((s) => s.id));
    for (const nama of file) await hapusFoto(nama).catch((e) => { if (!/not.?found/i.test(e.message)) throw e; });
    await hapus('surat', { id: `eq.${id}` }); // balasan ikut terhapus otomatis
  }));
  hasil.forEach((h) => { if (h.reason) console.error(h.reason); });
  return hasil.filter((h) => h.status === 'fulfilled').length;
}
