// MODE DEMO: website bisa dicoba tanpa Supabase.
// Aktif hanya jika index.html dibuka langsung dari folder. Di Vercel tidak dipakai.
const MODE_DEMO = location.protocol === 'file:' || 'demo' in document.documentElement.dataset;

const demo = (() => {
  // Pengganti database: disimpan di browser ini saja
  let data = { surat: {}, balasan: [] };
  try { data = JSON.parse(localStorage.getItem('demo-nyumi-2')) || data; } catch {}
  const simpan = () => { try { localStorage.setItem('demo-nyumi-2', JSON.stringify(data)); } catch {} };
  const acak = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');

  function bersihkan() {
    for (const [id, s] of Object.entries(data.surat)) {
      if (new Date(s.berlaku_sampai) > new Date()) continue;
      delete data.surat[id];
      data.balasan = data.balasan.filter((b) => b.id !== id);
    }
    simpan();
  }
  function ambil(id) {
    if (!data.surat[id]) throw new Error('Surat ini tidak ada atau sudah hilang. Surat Nyumi hanya bertahan 24 jam.');
    return data.surat[id];
  }
  function buka(id, kode) {
    const surat = ambil(id);
    if (surat.kode && (kode || '').trim().toLowerCase() !== surat.kode.trim().toLowerCase()) throw new Error('Kode rahasianya salah.');
    return surat;
  }

  const api = {
    surat(isi) {
      const id = acak(8), kunci = acak(16), berlaku_sampai = new Date(Date.now() + 864e5).toISOString();
      data.surat[id] = { ...isi, kunci, berlaku_sampai, dibuka_pada: null };
      simpan();
      return { id, kunci, berlaku_sampai };
    },
    intip({ id }) {
      const s = ambil(id);
      return { untuk: s.untuk, suasana: s.suasana, terkunci: Boolean(s.kode) };
    },
    buka({ id, kode, kunci }) {
      const s = buka(id, kode);
      if (kunci !== s.kunci) s.dibuka_pada ||= new Date().toISOString(); // pengirim sendiri tidak dihitung
      simpan();
      const { kunci: _, kode: rahasia, dibuka_pada, ...isi } = s;
      return isi; // gambar sendiri ikut di dalamnya
    },
    balas({ id, kode, pesan }) {
      buka(id, kode);
      data.balasan.push({ id, pesan, dibuat_pada: new Date().toISOString() });
      simpan();
      return { terkirim: true };
    },
    balasan({ kunci }) {
      const [id, s] = Object.entries(data.surat).find(([, s]) => s.kunci === kunci) || [];
      if (!s) throw new Error('Link ini tidak valid atau suratnya sudah hilang setelah 24 jam.');
      return { untuk: s.untuk, suasana: s.suasana, dibuka_pada: s.dibuka_pada, berlaku_sampai: s.berlaku_sampai, balasan: data.balasan.filter((b) => b.id === id) };
    },
  };
  return async (nama, isi) => {
    // Tab lain mungkin sudah menambah data
    try { data = JSON.parse(localStorage.getItem('demo-nyumi-2')) || data; } catch {}
    bersihkan();
    return structuredClone(api[nama](structuredClone(isi)));
  };
})();
