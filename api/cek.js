// GET /api/cek - buka di browser untuk melihat apakah semuanya sudah tersambung
import { kirim } from '../lib/bantuan.js';
import { ambil, cekBucket } from '../lib/supabase.js';

const coba = (janji) => janji.then(() => true, (e) => { console.error(e); return false; });

export async function GET() {
  const [tabel_surat, tabel_balasan, tempat_foto] = await Promise.all([
    coba(ambil('surat', { select: 'id', limit: '1' })),
    coba(ambil('balasan', { select: 'id', limit: '1' })),
    coba(cekBucket()),
  ]);
  const hasil = {
    SUPABASE_URL: Boolean(process.env.SUPABASE_URL),
    SUPABASE_SECRET_KEY: Boolean(process.env.SUPABASE_SECRET_KEY),
    GIPHY_API_KEY: Boolean(process.env.GIPHY_API_KEY),
    tabel_surat, tabel_balasan, tempat_foto,
  };
  // GIPHY hanya pelengkap: tanpa kuncinya pun website tetap siap
  const siap = Object.entries(hasil).every(([nama, ada]) => ada || nama === 'GIPHY_API_KEY');
  return kirim({ siap, ...hasil });
}
