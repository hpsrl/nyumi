// Lagu untuk surat. Data dan cuplikan 30 detiknya dari iTunes Search API (gratis, tanpa kunci).
// Aturan Apple: cuplikan hanya boleh diputar langsung (tidak disimpan), diberi keterangan
// "provided courtesy of iTunes", dan ada link ke lagunya. Ketiganya ada di pemutar di bawah.
// Surat hanya menyimpan nomor lagunya.

// Pratinjau di Claude memblokir situs luar, jadi di sana hanya ada lagu pilihan tanpa suara
const MUSIK_BISA = !('demo' in document.documentElement.dataset);

// Lagu pilihan untuk tiap tema, ditambah dua topik (kangen dan ultah). Isi tiap baris: nomor di Apple Music | judul | penyanyi
// Mau menambah lagu? Nomornya ada di belakang "?i=" pada link lagu di music.apple.com
const LAGU_PILIHAN = {
  harapan: `
    1509862732 | Rehat | Kunto Aji
    1456264904 | Evaluasi | Hindia
    1461737327 | Secukupnya | Hindia
    1137907564 | Manusia Kuat | Tulus
    1612164680 | Diri | Tulus
    593913989 | Ya Sudahlah | Bondan Prakoso & Fade to Black
    766160395 | Laskar Pelangi | Nidji
    1486341001 | Pelukku Untuk Pelikmu | Fiersa Besari
    1582402644 | Takut | Idgitaf
    1695942715 | Satu-Satu | Idgitaf
    1749877048 | Untungnya, Hidup Harus Tetap Berjalan | Bernadya
    1867165290 | 33x | Perunggu
    326498210 | Melompat Lebih Tinggi | Sheila On 7
    1123076826 | Fix You | Coldplay
    716084636 | Firework | Katy Perry
    1061182684 | Fight Song | Rachel Platten
    1440860498 | On Top of the World | Imagine Dragons
    1440632860 | The Climb | Miley Cyrus
    1440863202 | I Lived | OneRepublic
    430514893 | Unwritten | Natasha Bedingfield
    1452667067 | Happy New Year | ABBA
    1440934434 | New Year's Day | Taylor Swift
    1596532189 | Life Goes On | BTS
    675798125 | Don't Stop Believin' | Journey`,
  suka: `
    1690609217 | From The Start | Laufey
    1612164263 | Jatuh Suka | Tulus
    918912463 | Teman Hidup | Tulus
    1695703750 | Semua Aku Dirayakan | Nadin Amizah
    1729979048 | Dari planet lain | Sal Priadi
    1612160414 | Mesra-mesraannya kecil-kecilan dulu | Sal Priadi
    1511880841 | Jatuh Hati | Raisa
    853560088 | Cinta Dan Rahasia (feat. Glenn Fredly) | Yura Yunita
    1537179895 | Siapkah Kau 'Tuk Jatuh Cinta Lagi | HIVI!
    1539567850 | Remaja | HIVI!
    1532387291 | Dengan Caraku | Arsy Widianto & Brisia Jodie
    326500890 | Anugerah Terindah Yang Pernah Kumiliki | Sheila On 7
    1746334967 | Aduh | MALIQ & D'Essentials
    1649867298 | Untitled | Rahmania Astrini & MALIQ & D'Essentials
    1580491233 | Every Summertime | NIKI
    1787908642 | To the Bone | Pamungkas & The PeoplePeople
    1667888656 | Glue Song | beabadoobee
    1440494024 | Enchanted | Taylor Swift
    1468058173 | Lover | Taylor Swift
    576670459 | Just the Way You Are | Bruno Mars
    1193701400 | Perfect | Ed Sheeran
    1781856632 | seasons | wave to earth
    1799080776 | Best Part (feat. H.E.R.) | Daniel Caesar
    1581702085 | Until I Found You | Stephen Sanchez
    1657231962 | Ditto | NewJeans`,
  maaf: `
    325021280 | Maaf | Jikustik
    1566635266 | Masih Sahabatku Kekasihku | ADA Band
    326499684 | Seberapa Pantas | Sheila On 7
    326498211 | Berhenti Berharap | Sheila On 7
    1753311080 | Separuh Aku | Noah
    1869207897 | Waktu Yang Salah (feat. Thantri Sundari) | Fiersa Besari
    1535258893 | Lantas | Juicy Luicy
    1612164667 | Hati-Hati di Jalan | Tulus
    1435761020 | Rumpang | Nadin Amizah
    1644649173 | Apa Mungkin | Bernadya
    1726565147 | Kata Mereka Ini Berlebihan | Bernadya
    1509861113 | Kali Kedua | Raisa
    1442692592 | Sorry | Justin Bieber
    1051332387 | Hello | Adele
    1122776155 | The Scientist | Coldplay
    1489409727 | Apologize | OneRepublic
    573962555 | When I Was Your Man | Bruno Mars
    675052604 | Hard To Say I'm Sorry | Chicago
    1881488745 | Sorry Seems To Be The Hardest Word | Ray Charles & Elton John
    1440920489 | Back to December | Taylor Swift
    1597765076 | It'll Be Okay | Shawn Mendes
    1440818422 | Somewhere Only We Know | Keane`,
  terimakasih: `
    1512861068 | Bertaut | Nadin Amizah
    1481804589 | Rumah Ke Rumah | Hindia
    1775213606 | Ibu | Iwan Fals
    1483031827 | Cinta Luar Biasa | Andmesh
    472229093 | Sahabat Sejati | Sheila On 7
    326499017 | Sobat | Padi
    1586629011 | Dunia Tipu-Tipu | Yura Yunita
    921594530 | Bahagia | GAC
    1005554548 | Thank You | Dido
    1444047062 | A Song for Mama | Boyz II Men
    6781080313 | You're My Best Friend | Queen
    578054251 | Count on Me | Bruno Mars
    1172996974 | One Call Away | Charlie Puth
    1452873021 | You've Got a Friend In Me | Randy Newman
    747087669 | You've Got a Friend | Carole King
    391725484 | Lean On Me | Bill Withers
    1440821398 | Thank You for the Music | ABBA
    1598730988 | Magic Shop | BTS
    475321718 | You Raise Me Up | Westlife`,
  random: `
    1080544236 | Lagu Santai | Steven & Coconuttreez
    1503120873 | Zona Nyaman | Fourtwnty
    1265176276 | Konservatif | The Adams
    910110687 | Piknik '72 | Naif
    1775215695 | Dangdut is The Music of My Country | Project Pop
    1753912757 | Ingatlah Hari Ini | Project Pop
    1763798334 | Rasa ini | Vierra
    1557261225 | Begadang | Rhoma Irama
    1790150960 | Kartonyono Medot Janji | Denny Caknan
    1670092785 | Is It The Answer | Reality Club
    1559523359 | Never Gonna Give You Up | Rick Astley
    1615585008 | As It Was | Harry Styles
    1485802967 | Watermelon Sugar | Harry Styles
    1744253558 | Espresso | Sabrina Carpenter
    1692686518 | Super Shy | NewJeans
    1739659142 | BIRDS OF A FEATHER | Billie Eilish
    850583586 | Feel Good Inc | Gorillaz
    1560113134 | Lilac | IU
    1452862511 | Gangnam Style | PSY
    1456444818 | September | Earth, Wind & Fire`,
  kangen: `
    1443724499 | Dekat Di Hati | RAN
    1594602986 | Kangen | Dewa 19
    326500979 | Dan... | Sheila On 7
    535415290 | Yogyakarta | KLa Project
    1692125490 | Satu Bulan | Bernadya
    1483031832 | Hanya Rindu | Andmesh
    1443175247 | Hey There Delilah | Plain White T's
    1440894335 | ILYSB | LANY
    277635829 | Lucky | Jason Mraz & Colbie Caillat
    1840643265 | Sampai Jadi Debu | Banda Neira`,
  ultah: `
    1440821356 | Happy Birthday | Stevie Wonder
    1535221405 | Selamat Ulang Tahun | Jamrud
    1440871467 | Birthday | Katy Perry
    1441134086 | Birthday | The Beatles
    1440935562 | 22 | Taylor Swift
    1426977993 | Celebration | Kool & The Gang`,
};
for (const nama in LAGU_PILIHAN) {
  LAGU_PILIHAN[nama] = LAGU_PILIHAN[nama].trim().split('\n').map((baris) => {
    const [id, judul, artis] = baris.split('|').map((x) => x.trim());
    return { id, judul, artis };
  });
}
const SEMUA_PILIHAN = [...new Map(Object.values(LAGU_PILIHAN).flat().map((l) => [l.id, l])).values()];
// Topik yang terbaca di surat (lihat bacaKonteks di stiker.js) -> daftar lagunya
const LAGU_TOPIK = { kangen: 'kangen', ultah: 'ultah', maaf: 'maaf', sedih: 'maaf', terimakasih: 'terimakasih', cinta: 'suka', malu: 'suka', semangat: 'harapan', tahunbaru: 'harapan', bangga: 'harapan', lucu: 'random', random: 'random' };

// Menyusun urutan saran:
//   1. lagu tema dikocok, jadi urutannya berbeda tiap kali
//   2. kalau isi suratnya menyebut topik lain, lagunya diselipkan bergantian
//   3. penyanyi yang sama dijauhkan, supaya tidak muncul berdekatan
function susunLagu(tema, topik) {
  const utama = kocok(LAGU_PILIHAN[tema]), nama = LAGU_TOPIK[topik];
  const selipan = nama && nama !== tema ? kocok(LAGU_PILIHAN[nama]) : [];
  const antre = [...new Set(utama.flatMap((l, i) => [selipan[i], l]).filter(Boolean))];
  const hasil = [];
  while (antre.length) {
    const dekat = hasil.slice(-4).map((l) => l.artis);
    const i = Math.max(0, antre.findIndex((l) => !dekat.includes(l.artis)));
    hasil.push(...antre.splice(i, 1));
  }
  return hasil;
}

// Gambar piringan kecil untuk lagu yang sampulnya tidak ada
const SAMPUL_KOSONG = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52"><circle cx="26" cy="26" r="19" fill="#2f2338"/><circle cx="26" cy="26" r="13" fill="none" stroke="#5a4a66"/><circle cx="26" cy="26" r="7" fill="#ff8fa8"/><circle cx="26" cy="26" r="1.600" fill="#fff"/></svg>');

// Tiga jalan mencari lagu. Kalau yang satu gagal, yang berikutnya dicoba.
async function ambilJson(alamat) {
  const r = await fetch(alamat, { signal: AbortSignal.timeout(7000) });
  if (!r.ok) throw new Error('Gagal ' + r.status);
  return r.json();
}
// isian = { q: kata } untuk mencari, atau { id: nomor } untuk satu lagu
const alamatApple = ({ q, id }) => 'https://itunes.apple.com/' + (id ? 'lookup?' + new URLSearchParams({ id, country: 'ID' })
  : 'search?' + new URLSearchParams({ term: q, media: 'music', entity: 'song', limit: 20, country: 'ID' }));
const lewatServer = (isian) => ambilJson('/api/lagu?' + new URLSearchParams(isian));
const lewatBrowser = (isian) => ambilJson(alamatApple(isian));
let nomorSkrip = 0;
const lewatSkrip = (isian) => new Promise((berhasil, gagal) => { // cara resmi Apple untuk website (JSONP)
  const nama = 'hasilLagu' + ++nomorSkrip, skrip = document.createElement('script');
  const selesai = (lanjut, isi) => { clearTimeout(batas); window[nama] = () => {}; skrip.remove(); lanjut(isi); };
  const batas = setTimeout(() => selesai(gagal, new Error('Terlalu lama')), 7000);
  window[nama] = (data) => selesai(berhasil, data);
  skrip.onerror = () => selesai(gagal, new Error('Skrip gagal dimuat'));
  skrip.src = alamatApple(isian) + '&callback=' + nama;
  document.head.append(skrip);
});

async function tanyaApple(isian) {
  let masalah;
  for (const jalan of MODE_DEMO ? [lewatBrowser, lewatSkrip] : [lewatServer, lewatBrowser, lewatSkrip]) {
    try {
      const { results } = await jalan(isian);
      if (Array.isArray(results)) return results.filter((l) => l.kind === 'song' && l.previewUrl).map((l) => ({
        id: String(l.trackId), judul: l.trackName, artis: l.artistName, cuplikan: l.previewUrl, link: l.trackViewUrl,
        sampul: (l.artworkUrl100 || '').replace('100x100', '300x300'),
      }));
    } catch (e) { masalah = e; }
  }
  throw masalah || new Error('Jawabannya tidak terbaca');
}

const ingatanLagu = new Map(); // yang sudah pernah dicari tidak perlu ditanya lagi
async function cariLagu(kata) {
  const q = kata.toLowerCase();
  if (!MUSIK_BISA) return SEMUA_PILIHAN.filter((l) => (l.judul + ' ' + l.artis).toLowerCase().includes(q));
  if (!ingatanLagu.has(q)) {
    // Lagu yang sama sering terbit di beberapa album. Cukup tampil sekali.
    const unik = new Map();
    for (const l of await tanyaApple({ q })) { const sama = (l.judul + '|' + l.artis).toLowerCase(); if (!unik.has(sama)) unik.set(sama, l); }
    ingatanLagu.set(q, [...unik.values()]);
  }
  return ingatanLagu.get(q);
}
// Melengkapi lagu pilihan dengan sampul dan cuplikannya, semuanya dalam satu permintaan
async function lengkapiLagu(daftar) {
  const kurang = daftar.filter((l) => !l.cuplikan);
  if (!MUSIK_BISA || !kurang.length) return;
  for (const lengkap of await tanyaApple({ id: kurang.map((l) => l.id).join() })) Object.assign(kurang.find((l) => l.id === lengkap.id) || {}, lengkap);
}
async function ambilLagu(id) {
  const [lagu] = MUSIK_BISA ? await tanyaApple({ id }) : SEMUA_PILIHAN.filter((l) => l.id === id);
  if (!lagu) throw new Error('Lagunya tidak ditemukan');
  return lagu;
}

// ---------- Pemutar ----------
const IKON = {
  putar: '<path d="M8 5.200v13.600a1 1 0 0 0 1.500.900l11-6.800a1 1 0 0 0 0-1.800l-11-6.800a1 1 0 0 0-1.500.900Z"/>',
  jeda: '<rect x="5.500" y="4.500" width="4.800" height="15" rx="1.800"/><rect x="13.700" y="4.500" width="4.800" height="15" rx="1.800"/>',
};
const menit = (detik) => `${Math.floor(detik / 60)}:${String(Math.floor(detik % 60)).padStart(2, '0')}`;

// Batang gelombang untuk hiasan garis waktu. Bentuknya dihitung dari nomor lagu, jadi tiap lagu punya pola sendiri.
const JUMLAH_BATANG = 34;
function buatGelombang(id) {
  let acak = Number(id) % 2147483647 || 1;
  return Array.from({ length: JUMLAH_BATANG }, (_, i) => {
    acak = acak * 48271 % 2147483647;
    const lengkung = 0.55 + 0.45 * Math.sin(i / JUMLAH_BATANG * Math.PI * 3 + Number(id) % 7);
    return `<i style="--t:${Math.round(22 + lengkung * (acak % 1000) / 1000 * 78)}%;--d:${acak % 900}ms"></i>`;
  }).join('');
}

// Membuat kartu pemutar untuk satu lagu: sampul dengan piringan di belakangnya, judul, tombol putar, dan gelombang.
// terus = true: lagunya diulang terus sampai tombol jeda ditekan (dipakai di surat yang diterima).
function buatPemutar(lagu, terus = false) {
  const kotak = document.createElement('div');
  kotak.className = 'pemutar';
  kotak.innerHTML = `<div class="album" aria-hidden="true"><div class="hitam"><b></b></div><img alt=""><i>♪</i><i>♫</i><i>♪</i></div>
    <p class="nama-lagu"><b></b><span></span></p>
    <div class="kendali">
      <button type="button" class="tombol-putar"><svg viewBox="0 0 24 24" aria-hidden="true"></svg></button>
      <div class="gelombang"><div aria-hidden="true">${buatGelombang(lagu.id)}</div><input type="range" min="0" max="30" step="0.1" value="0" aria-label="Posisi lagu"></div>
      <span class="jam">0:00</span>
    </div>
    <p class="asal"></p>`;
  const cari = (s) => kotak.querySelector(s);
  const tombol = cari('.tombol-putar'), geser = cari('input'), jam = cari('.jam'), asal = cari('.asal');
  const batang = [...kotak.querySelectorAll('.gelombang i')];
  const audio = new Audio();
  audio.preload = 'none';
  audio.loop = terus;
  let batas, sudahDiperbarui = false, sedangGeser = false, terhenti = false;

  // Semua teks dari Apple dipasang sebagai teks biasa, bukan HTML
  const isi = () => {
    cari('.nama-lagu b').textContent = lagu.judul;
    cari('.nama-lagu span').textContent = lagu.artis;
    const sampul = cari('img');
    sampul.onerror = () => { sampul.onerror = null; sampul.src = SAMPUL_KOSONG; };
    sampul.src = lagu.sampul || SAMPUL_KOSONG;
    const a = document.createElement('a');
    a.href = /^https:\/\/(music|itunes)\.apple\.com\//.test(lagu.link || '') ? lagu.link : 'https://music.apple.com/id/song/' + lagu.id;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = 'Dengar lengkap di Apple Music';
    const ket = document.createElement('span');
    ket.textContent = MUSIK_BISA ? 'Cuplikan provided courtesy of iTunes' : 'Di website aslinya, lagunya bunyi';
    asal.replaceChildren(a, ket);
  };
  const keadaan = (nama) => { // diam, memuat, main
    clearTimeout(batas);
    kotak.dataset.keadaan = nama;
    tombol.querySelector('svg').innerHTML = nama === 'main' ? IKON.jeda : IKON.putar;
    tombol.setAttribute('aria-label', (nama === 'main' ? 'Jeda ' : 'Putar ') + lagu.judul);
    if (nama === 'memuat') batas = setTimeout(gagal, 15000);
  };
  const tunjukkan = (detik) => {
    jam.textContent = menit(detik);
    batang.forEach((b, i) => b.classList.toggle('lewat', detik > 0 && i / JUMLAH_BATANG <= detik / geser.max));
  };
  const kabar = (teks) => { asal.querySelector('span').textContent = teks; };
  const mulai = () => {
    if (!audio.getAttribute('src')) audio.src = lagu.cuplikan;
    keadaan('memuat');
    audio.play().catch((e) => { if (e.name === 'NotAllowedError') keadaan('diam'); }); // kesalahan lain ditangani di onerror
  };
  async function gagal() {
    if (!kotak.isConnected) return;
    audio.pause();
    audio.removeAttribute('src');
    // Alamat cuplikan bisa kedaluwarsa. Minta yang baru sekali, lalu coba lagi.
    if (!sudahDiperbarui) {
      sudahDiperbarui = true;
      keadaan('memuat');
      try {
        lagu = await ambilLagu(lagu.id);
        if (!kotak.isConnected) return;
        isi();
        return mulai();
      } catch {}
    }
    keadaan('diam');
    sudahDiperbarui = false;
    kabar('Cuplikannya belum bisa diputar. Cek internet, lalu tekan lagi.');
  }
  audio.onplaying = () => { keadaan('main'); kabar('Cuplikan provided courtesy of iTunes'); };
  audio.onwaiting = () => { if (!audio.paused) keadaan('memuat'); };
  audio.onpause = () => {
    if (kotak.dataset.keadaan !== 'main') return;
    terhenti = terus && document.hidden; // dihentikan HP (telepon, pindah aplikasi), bukan oleh tombol jeda
    keadaan('diam');
  };
  // Begitu halamannya dibuka lagi, lagu yang dihentikan HP dilanjutkan
  const lanjutkan = () => {
    if (!document.hidden && terhenti && kotak.dataset.keadaan === 'diam') mulai();
    if (!document.hidden) terhenti = false;
  };
  if (terus) document.addEventListener('visibilitychange', lanjutkan);
  audio.onended = () => { keadaan('diam'); audio.currentTime = 0; };
  audio.onerror = () => { if (audio.getAttribute('src')) gagal(); };
  audio.onloadedmetadata = () => { if (Number.isFinite(audio.duration)) geser.max = audio.duration; };
  audio.ontimeupdate = () => { if (!sedangGeser) { geser.value = audio.currentTime; tunjukkan(audio.currentTime); } };
  geser.oninput = () => { sedangGeser = true; tunjukkan(Number(geser.value)); };
  geser.onchange = () => { sedangGeser = false; if (audio.getAttribute('src')) audio.currentTime = geser.value; else { geser.value = 0; tunjukkan(0); } };
  tombol.onclick = () => {
    if (!MUSIK_BISA) return kabar('Pratinjau ini tanpa suara. Coba di website aslinya, ya');
    if (kotak.dataset.keadaan === 'diam') mulai();
    else { audio.pause(); keadaan('diam'); }
  };
  kotak.tekan = () => tombol.click(); // dipakai saat lagunya dipilih, supaya langsung diputar
  kotak.hentikan = () => { document.removeEventListener('visibilitychange', lanjutkan); clearTimeout(batas); audio.pause(); audio.removeAttribute('src'); audio.load(); };
  isi();
  keadaan('diam');
  return kotak;
}

// Dipakai penerima: suratnya hanya berisi nomor lagu, jadi datanya diminta dulu
function pemutarDariNomor(id, langsung = false, terus = false) {
  const kotak = document.createElement('div'), kabar = document.createElement('p');
  kotak.className = 'pemutar menunggu-lagu';
  kotak.append(kabar);
  const muat = async () => {
    kabar.textContent = 'Memuat lagunya...';
    try {
      const pemutar = buatPemutar(await ambilLagu(id), terus);
      if (!kotak.isConnected) return;
      kotak.replaceWith(pemutar);
      if (langsung) pemutar.tekan();
    } catch {
      const ulang = document.createElement('button');
      ulang.type = 'button';
      ulang.className = 'acak';
      ulang.textContent = 'Coba lagi';
      ulang.onclick = muat;
      kabar.replaceChildren('Lagunya belum bisa dimuat. ', ulang);
    }
  };
  muat();
  return kotak;
}
