// Ada tiga tab:
//   Stiker = stiker khas Nyumi (nyumi.js dan lucu.js). Saat mencari, hasil GIPHY dan KLIPY menyusul di bawahnya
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

// GIPHY dan KLIPY
const alamatGambar = new Map(); // gambar milik pengguna: id -> isi atau alamatnya
const alamatGiphy = new Map(); // id -> alamat gambar, hanya selama halaman terbuka

// Kamus ringkas kata stiker populer (Indonesia -> Inggris)
const KAMUS_ID_EN = {
  'terima kasih': 'thank you',
  'ulang tahun': 'birthday',
  'tahun baru': 'new year',
  kucing: 'cat',
  anjing: 'dog',
  kelinci: 'bunny',
  beruang: 'bear',
  bebek: 'duck',
  lucu: 'cute',
  gemoy: 'cute',
  imut: 'cute',
  ngakak: 'laughing',
  ketawa: 'laugh',
  sedih: 'sad',
  nangis: 'crying',
  senang: 'happy',
  bahagia: 'happy',
  kangen: 'miss you',
  rindu: 'miss you',
  maaf: 'sorry',
  makasih: 'thank you',
  semangat: 'good luck',
  cinta: 'love',
  sayang: 'love',
  suka: 'like',
  peluk: 'hug',
  malu: 'shy',
  marah: 'angry',
  kaget: 'shocked',
  ngantuk: 'sleepy',
  tidur: 'sleep',
  lapar: 'hungry',
  makan: 'eat',
  minum: 'drink',
  kopi: 'coffee',
  bunga: 'flower',
  hati: 'heart',
  bintang: 'star',
  ultah: 'birthday',
  wisuda: 'graduation',
  bangga: 'proud',
  gabut: 'bored',
  bosen: 'bored',
};

const PENANDA_ID = /\b(aku|kamu|yang|dan|di|ke|nya|banget|bgt|gak|nggak|ga|lagi|buat|buatku|buatmu|sama|dong|nih|deh|aja|saja)\b/i;

// Deteksi otomatis konteks bahasa Indonesia atau Inggris
function siapkanKataGiphy(teks) {
  let hasil = teks.toLowerCase().trim();
  let diterjemahkan = false;
  let punyaKataId = PENANDA_ID.test(hasil);

  for (const [id, en] of Object.entries(KAMUS_ID_EN)) {
    const pola = new RegExp(`\\b${id}\\b`, 'gi');
    if (pola.test(hasil)) {
      hasil = hasil.replace(pola, en);
      diterjemahkan = true;
      punyaKataId = true;
    }
  }

  hasil = hasil.replace(/\s+/g, ' ').trim();
  const adaSisaId = PENANDA_ID.test(teks);
  if (!punyaKataId || (diterjemahkan && !adaSisaId)) {
    return { q: hasil, lang: 'en', asli: teks };
  }
  return { q: hasil, lang: 'id', asli: teks };
}

// Pengaturan kunci stiker dari server
let kunciStiker;
async function muatKunciStiker() {
  if (MODE_DEMO) return { giphy: '', klipy: '' };
  if (!kunciStiker) {
    const r = await fetch('/api/pengaturan');
    const data = await r.json();
    kunciStiker = { giphy: data.giphy || '', klipy: data.klipy || '' };
  }
  return kunciStiker;
}

async function giphy(jalur, isian) {
  const { giphy: kunci } = await muatKunciStiker();
  if (!kunci) return [];
  const r = await fetch(`https://api.giphy.com/v1/${jalur}?${new URLSearchParams({ api_key: kunci, ...isian })}`);
  if (!r.ok) throw new Error(r.status === 429 ? 'Kuota GIPHY sedang habis' : 'GIPHY tidak bisa dimuat');
  return (await r.json()).data.map((g) => {
    alamatGiphy.set(g.id, g.images.fixed_width.webp || g.images.fixed_width.url);
    return { jenis: 'giphy', id: g.id, kata: [g.title || 'GIPHY'] };
  });
}

// Ambil URL gambar KLIPY (prioritaskan ukuran md biar ringan)
function bacaItemKlipy(list) {
  return (list || []).map((k) => {
    const url = k.file?.md?.webp?.url || k.file?.md?.gif?.url || k.file?.hd?.gif?.url;
    if (!url || !k.slug) return null;
    alamatGiphy.set(k.slug, url);
    return { jenis: 'klipy', id: k.slug, kata: [k.title || 'KLIPY'] };
  }).filter(Boolean);
}

async function cariKlipy(kata, lang) {
  const { klipy: kunci } = await muatKunciStiker();
  if (!kunci) return [];
  const param = new URLSearchParams({
    q: kata,
    per_page: 16,
    locale: lang === 'id' ? 'id_ID' : 'en_US',
    content_filter: 'low',
  });
  const r = await fetch(`https://api.klipy.com/api/v1/${kunci}/gifs/search?${param}`);
  if (!r.ok) throw new Error('KLIPY tidak bisa dimuat');
  const json = await r.json();
  return bacaItemKlipy(json?.data?.data);
}

// Panggil GIPHY dan KLIPY bersamaan tanpa nunggu salah satu habis
async function cariGiphy(kata) {
  const { q, lang, asli } = siapkanKataGiphy(kata);
  const [resGiphy, resKlipy] = await Promise.allSettled([
    giphy('gifs/search', { q, limit: 16, rating: 'pg', lang }),
    cariKlipy(q, lang),
  ]);

  const listGiphy = resGiphy.status === 'fulfilled' ? resGiphy.value : [];
  const listKlipy = resKlipy.status === 'fulfilled' ? resKlipy.value : [];
  let hasil = [...listGiphy, ...listKlipy];

  // Fallback pakai kata asli kalau keduanya kosong dan query sempat diterjemahkan
  if (!hasil.length && q !== asli.toLowerCase().trim()) {
    const [fbGiphy, fbKlipy] = await Promise.allSettled([
      giphy('gifs/search', { q: asli, limit: 16, rating: 'pg', lang: 'id' }),
      cariKlipy(asli, 'id'),
    ]);
    hasil = [
      ...(fbGiphy.status === 'fulfilled' ? fbGiphy.value : []),
      ...(fbKlipy.status === 'fulfilled' ? fbKlipy.value : []),
    ];
  }
  return hasil;
}

// Muat ulang URL stiker GIPHY dan KLIPY saat penerima membuka surat
async function siapkanGiphy(daftar) {
  const { klipy: kunciKlipy } = await muatKunciStiker();
  const idGiphy = [...new Set(daftar.filter((s) => s.jenis === 'giphy' && !alamatGiphy.has(s.id)).map((s) => s.id))];
  if (idGiphy.length) await giphy('gifs', { ids: idGiphy.join(',') });

  const slugKlipy = [...new Set(daftar.filter((s) => s.jenis === 'klipy' && !alamatGiphy.has(s.id)).map((s) => s.id))];
  if (slugKlipy.length && kunciKlipy) {
    const r = await fetch(`https://api.klipy.com/api/v1/${kunciKlipy}/gifs/items?slugs=${encodeURIComponent(slugKlipy.join(','))}`);
    if (r.ok) {
      const json = await r.json();
      bacaItemKlipy(json?.data?.data);
    }
  }
}

// Membuat gambar untuk semua jenis. Mengembalikan null kalau tidak ada gambarnya.
function buatGambarStiker({ jenis, id, bingkai }) {
  const img = new Image();
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  const alamat = jenis === 'nyumi' ? gambarNyumi(id) : (jenis === 'gambar' ? alamatGambar : alamatGiphy).get(id);
  if (!alamat) return null;
  if (bingkai) img.onload = () => {
    img.style.aspectRatio = `${img.naturalWidth} / ${img.naturalHeight}`;
    img.classList.add(img.naturalWidth >= img.naturalHeight ? 'melebar' : 'meninggi');
  };
  img.src = alamat;
  return img;
}