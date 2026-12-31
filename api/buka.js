// POST /api/buka - isi lengkap surat, dikirim saat amplop diketuk
import { endpoint } from '../lib/bantuan.js';
import { cariSurat, periksaKode, sidikJari } from '../lib/kunci.js';
import { linkFoto, ubah } from '../lib/supabase.js';

export const POST = endpoint(async ({ id, kode, kunci }) => {
  const surat = await cariSurat(id);
  await periksaKode(surat, kode);
  // Tandai pertama kali dibuka, supaya pembuat tahu suratnya sudah sampai.
  // Kalau yang membuka pengirimnya sendiri (punya kunci balasan), jangan ditandai.
  const pengirim = typeof kunci === 'string' && sidikJari(kunci) === surat.kunci_balasan_hash;
  if (!surat.dibuka_pada && !pengirim) {
    await ubah('surat', { id: `eq.${id}`, dibuka_pada: 'is.null' }, { dibuka_pada: new Date().toISOString() }).catch(console.error);
  }
  // Link sementara untuk tiap gambar. Yang gagal dilewati, isi surat tetap terbaca.
  const link = (nama) => linkFoto(nama).catch((e) => { console.error(e); return null; });
  const namaGambar = [...new Set(surat.stiker.filter((s) => s.jenis === 'gambar').map((s) => s.id))];
  const gambar = Object.fromEntries(await Promise.all(namaGambar.map(async (n) => [n, await link(n)])));

  return {
    untuk: surat.untuk,
    dari: surat.dari,
    suasana: surat.suasana,
    pesan: surat.pesan,
    stiker: surat.stiker.filter((s) => s.jenis !== 'musik'),
    lagu: surat.stiker.find((s) => s.jenis === 'musik')?.id || null,
    berlaku_sampai: surat.berlaku_sampai,
    gambar,
  };
});
