// Ada tiga tab:
//   Stiker = stiker khas Nyumi (nyumi.js dan lucu.js). Saat mencari, hasil GIPHY menyusul di bawahnya
//   Foto   = gambar pilihan pengguna sendiri
//   Musik  = satu lagu untuk surat ini (musik.js)
// Surat hanya menyimpan jenis dan id-nya, bukan gambar atau lagunya.

// Kata di surat -> topik stiker
const TOPIK = [
  [/kangen|rindu/g, 'kangen'],
  [/maaf|sorry|salahku|menyesal|nyesel/g, 'maaf'],
  [/makasih|terima ?kasih|thanks|thank you/g, 'terimakasih'],
  [/sayang|cinta|suka sama|jatuh hati|naksir|love/g, 'cinta'],
  [/semangat|kamu bisa|jangan menyerah|berani|mencoba|coba/g, 'semangat'],
  [/ulang ?tahun|ultah|birthday/g, 'ultah'],
  [/tahun baru|new year|new me|2027|harapan/g, 'tahunbaru'],
  [/selamat atas|lulus|wisuda|bangga/g, 'bangga'],
  [/sedih|nangis|peluk/g, 'sedih'],
  [/malu|gugup|deg-degan/g, 'malu'],
  [/wkwk|haha|lucu|ngakak/g, 'lucu'],
  [/random|gabut|bosan|bosen|iseng|nongkrong|main yuk|spill|curhat/g, 'random'],
];
const TOPIK_SUASANA = { harapan: 'tahunbaru', suka: 'cinta', maaf: 'maaf', terimakasih: 'terimakasih', random: 'random' };

// Topik yang disebut PALING AKHIR menang, karena itu yang sedang dibahas penulis
function bacaKonteks(teks) {
  let terbaik = null, posisi = -1;
  for (const [pola, topik] of TOPIK) {
    for (const cocok of teks.toLowerCase().matchAll(pola)) {
      if (cocok.index > posisi) { posisi = cocok.index; terbaik = { kata: cocok[0], topik }; }
    }
  }
  return terbaik;
}

// Kata pencarian GIPHY untuk tiap topik (GIPHY lebih lengkap dalam bahasa Inggris)
const KATA_GIPHY = {
  kangen: 'miss you', maaf: 'sorry', terimakasih: 'thank you', cinta: 'love', semangat: 'you can do it', ultah: 'happy birthday',
  tahunbaru: 'happy new year', bangga: 'congratulations', sedih: 'hug', malu: 'shy', lucu: 'funny', random: 'random funny',
};

// Pilihan yang cocok dengan topik, lalu dilengkapi yang cocok dengan jenis suratnya
function sarankan12(daftar, topik, suasana) {
  const punya = (t) => daftar.filter((s) => s.kata.includes(t));
  return [...new Set([...punya(topik), ...punya(TOPIK_SUASANA[suasana])])].slice(0, 12);
}
function cariDi(daftar, kata) {
  const topik = bacaKonteks(kata)?.topik;
  const potongan = kata.toLowerCase().split(/\s+/).filter((k) => k.length > 1);
  return daftar.filter((s) => s.kata.includes(topik) || potongan.some((k) => s.kata.some((n) => n.startsWith(k)))).slice(0, 60);
}

// ---------- GIPHY ----------
const alamatGambar = new Map(); // gambar milik pengguna: id -> isi atau alamatnya
const alamatGiphy = new Map(); // id -> alamat gambar, hanya selama halaman terbuka
let kunciGiphy;
async function giphy(jalur, isian) {
  if (MODE_DEMO) return [];
  if (kunciGiphy === undefined) kunciGiphy = (await (await fetch('/api/pengaturan')).json()).giphy || '';
  if (!kunciGiphy) return [];
  const r = await fetch(`https://api.giphy.com/v1/${jalur}?${new URLSearchParams({ api_key: kunciGiphy, ...isian })}`);
  if (!r.ok) throw new Error(r.status === 429 ? 'Kuota GIPHY sedang habis' : 'GIPHY tidak bisa dimuat');
  return (await r.json()).data.map((g) => {
    alamatGiphy.set(g.id, g.images.fixed_width.url);
    return { jenis: 'giphy', id: g.id, kata: [g.title || 'GIPHY'] };
  });
}
const cariGiphy = (kata) => giphy('stickers/search', { q: kata, limit: 16, rating: 'g' });

// Surat yang memakai stiker GIPHY perlu meminta alamat gambarnya lagi
async function siapkanGiphy(daftar) {
  const id = [...new Set(daftar.filter((s) => s.jenis === 'giphy' && !alamatGiphy.has(s.id)).map((s) => s.id))];
  if (id.length) await giphy('gifs', { ids: id.join(',') });
}

// Membuat gambar untuk semua jenis. Mengembalikan null kalau tidak ada gambarnya.
function buatGambarStiker({ jenis, id, bingkai }) {
  const img = new Image();
  img.alt = '';
  const alamat = jenis === 'nyumi' ? gambarNyumi(id) : (jenis === 'gambar' ? alamatGambar : alamatGiphy).get(id);
  if (!alamat) return null;
  if (bingkai) img.onload = () => {
    img.style.aspectRatio = `${img.naturalWidth} / ${img.naturalHeight}`;
    img.classList.add(img.naturalWidth >= img.naturalHeight ? 'melebar' : 'meninggi');
  };
  img.src = alamat;
  return img;
}
