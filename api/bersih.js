// GET /api/bersih - dipanggil Vercel otomatis sekali sehari (lihat vercel.json).
// Ini juga menjaga Supabase tetap aktif. Aman dibuka siapa saja: hanya surat kedaluwarsa yang terhapus.
import { kirim } from '../lib/bantuan.js';
import { bersihkan } from '../lib/bersih.js';

export async function GET() {
  try {
    return kirim({ terhapus: await bersihkan() });
  } catch (e) {
    console.error(e);
    return kirim({ error: 'Gagal membersihkan.' }, 500);
  }
}
