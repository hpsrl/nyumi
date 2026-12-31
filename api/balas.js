// POST /api/balas - penerima membalas surat
import { endpoint, Salah, teks } from '../lib/bantuan.js';
import { cariSurat, periksaKode } from '../lib/kunci.js';
import { ambil, tambah } from '../lib/supabase.js';

export const POST = endpoint(async ({ id, kode, pesan }) => {
  const isi = teks(pesan, 'Balasan', 500);
  const surat = await cariSurat(id);
  await periksaKode(surat, kode);

  const lama = await ambil('balasan', { surat_id: `eq.${surat.id}`, select: 'id', limit: '20' });
  if (lama.length >= 20) throw new Salah(429, 'Surat ini sudah punya 20 balasan.');

  await tambah('balasan', { surat_id: surat.id, pesan: isi });
  return { terkirim: true };
});
