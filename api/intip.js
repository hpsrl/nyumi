// POST /api/intip - data untuk amplop yang masih tertutup. Isi surat TIDAK ikut dikirim.
import { endpoint } from '../lib/bantuan.js';
import { cariSurat } from '../lib/kunci.js';

export const POST = endpoint(async ({ id }) => {
  const surat = await cariSurat(id);
  return { untuk: surat.untuk, suasana: surat.suasana, terkunci: Boolean(surat.kode_hash) };
});
