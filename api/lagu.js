// GET /api/lagu?q=kata   - mencari lagu di Apple Music
// GET /api/lagu?id=1,2,3 - data lagu berdasarkan nomornya, paling banyak 30
// Lewat server karena pencarian langsung dari browser kadang ditolak: Apple bisa mengirim izin akses milik website lain.
import { kirim } from '../lib/bantuan.js';

export async function GET(request) {
  const tanya = new URL(request.url).searchParams;
  const kata = (tanya.get('q') || '').trim(), id = tanya.get('id') || '';
  const cariId = /^\d{4,15}(,\d{4,15}){0,29}$/.test(id);
  if (!cariId && (kata.length < 2 || kata.length > 80)) return kirim({ error: 'Kata pencariannya 2 sampai 80 huruf.' }, 400);
  try {
    const alamat = cariId ? 'lookup?' + new URLSearchParams({ id, country: 'ID' })
      : 'search?' + new URLSearchParams({ term: kata, media: 'music', entity: 'song', limit: '20', country: 'ID' });
    const r = await fetch('https://itunes.apple.com/' + alamat, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error('iTunes menjawab ' + r.status);
    const { results } = JSON.parse(await r.text());
    // Kata yang sama disimpan sehari di jaringan Vercel, supaya cepat dan jatah pencarian ke Apple hemat
    return Response.json({ results }, { headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400' } });
  } catch (e) {
    console.error(e);
    return kirim({ error: 'Pencarian lagu sedang sibuk.' }, 503);
  }
}
