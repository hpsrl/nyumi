// POST /api/balasan - pengirim membaca balasan memakai kunci pribadinya
import { endpoint, Salah } from '../lib/bantuan.js';
import { sidikJari } from '../lib/kunci.js';
import { ambil } from '../lib/supabase.js';

export const POST = endpoint(async ({ kunci }) => {
  const hilang = new Salah(404, 'Link ini tidak valid atau suratnya sudah hilang setelah 24 jam.');
  if (typeof kunci !== 'string' || kunci.length !== 16) throw hilang;
  const [surat] = await ambil('surat', {
    kunci_balasan_hash: `eq.${sidikJari(kunci)}`,
    berlaku_sampai: `gt.${new Date().toISOString()}`,
    select: 'id,untuk,suasana,dibuka_pada,berlaku_sampai',
  });
  if (!surat) throw hilang;

  const balasan = await ambil('balasan', {
    surat_id: `eq.${surat.id}`, select: 'pesan,dibuat_pada', order: 'id.asc',
  });
  const { id, ...info } = surat;
  return { ...info, balasan };
});
