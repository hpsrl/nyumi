// GET /api/pengaturan - kunci GIPHY untuk browser.
// GIPHY mewajibkan pencarian langsung dari browser, jadi kunci ini memang terlihat pengunjung.
// Kunci rahasia Supabase JANGAN PERNAH ditambahkan di sini.
import { kirim } from '../lib/bantuan.js';

export const GET = () => kirim({ giphy: (process.env.GIPHY_API_KEY || '').trim() });
