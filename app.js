const $ = (id) => document.getElementById(id);

// ---------- Bicara dengan backend ----------
async function api(nama, isi, sudahDiminta) {
  if (MODE_DEMO) return demo(nama, isi);
  let jawaban, data;
  try {
    jawaban = await (sudahDiminta || fetch('/api/' + nama, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(isi) }));
    data = await jawaban.json();
  } catch {
    throw new Error('Tidak bisa terhubung. Periksa internetmu, lalu coba lagi.');
  }
  if (!jawaban.ok) throw new Error(data.error || 'Ada yang salah. Coba lagi.');
  return data;
}

// Menjalankan sesuatu sambil mematikan tombolnya, lalu menampilkan error kalau gagal
async function kerjakan(tombol, tempatError, tugas) {
  $(tempatError).textContent = '';
  tombol.disabled = true;
  try { await tugas(); } catch (e) { $(tempatError).textContent = e.message; } finally { tombol.disabled = false; }
}

// ---------- Pindah layar ----------
// #s-ID = penerima, #b-KUNCI = pembuat, #contoh = surat contoh, #tulis = menulis, selain itu = depan
const LAYAR = ['depan', 'tulis', 'selesai', 'surat', 'balasan', 'salah'];
function tampilkan(nama) {
  $('menunggu').hidden = nama !== 'menunggu';
  LAYAR.forEach((l) => { $('layar-' + l).hidden = l !== nama; });
  scrollTo(0, 0);
}
// Huruf di luar abjad Latin (misalnya Jepang dan Korea) fontnya besar, jadi baru diunduh kalau memang ditulis
const FONT_LENGKAP = 'https://fonts.googleapis.com/css2?family=Darumadrop+One&family=Zen+Maru+Gothic:wght@500;700;900&family=Playpen+Sans:wght@400;600&family=Caveat:wght@500;700&family=Klee+One:wght@400;600&family=Gaegu:wght@400;700&family=Shantell+Sans:wght@400;600&display=swap';
function hurufLain(...teks) {
  if (document.getElementById('font-lengkap') || !/(?![\u0000-\u00ff])\p{L}/u.test(teks.join(''))) return;
  const font = document.createElement('link');
  Object.assign(font, { id: 'font-lengkap', rel: 'stylesheet', href: FONT_LENGKAP });
  document.head.append(font);
}
// Tulisan tangan tiap tema disiapkan selagi amplopnya masih tertutup, supaya hurufnya tidak berganti saat surat keluar
function siapkanTulisan() {
  const nama = getComputedStyle(document.body).getPropertyValue('--tulis').trim();
  for (const tebal of [400, 600]) document.fonts?.load(`${tebal} 18px ${nama}`).catch(() => {});
}
document.querySelector('link[as=style]')?.addEventListener('load', () => { if (!$('layar-surat').hidden) siapkanTulisan(); });
const pakaiSuasana = (s) => { document.body.dataset.suasana = s; gambarLogo(s); };

let batalMain = new AbortController();
async function bukaHalaman() {
  const alamat = location.hash;
  const [, jenis, kode] = alamat.match(/^#([sb])-(.+)$/) || [];
  try {
    batalMain.abort(); // permainan di amplop sebelumnya dihentikan
    hentikanAnimasi();
    pasangPemutar($('lagu-baca'), ''); // lagunya berhenti saat pindah halaman
    pasangPemutar($('lagu-terpilih'), '');
    if (adalahContoh(location.hash.slice(1))) await siapkanAmplop(location.hash.slice(1));
    else if (jenis === 's') await siapkanAmplop(kode);
    else if (jenis === 'b') await muatBalasan(kode);
    else if (location.hash === '#tulis') { pakaiSuasana(draf.suasana); tampilkan('tulis'); aturTinggi(); sarankan(); }
    else if (location.hash === '#selesai' && suratTerakhir()) tampilkanSelesai(suratTerakhir());
    else { tampilkan('depan'); pilihTema(draf.suasana); }
  } catch (e) {
    if (location.hash !== alamat) return; // pengguna sudah pindah halaman
    $('pesan-salah').textContent = e.message;
    tampilkan('salah');
  }
}

// ---------- Layar depan ----------
const TEMA = {
  harapan: {
    nama: 'Resolusi', tombol: 'Tulis resolusi', ajakan: 'Resolusi tahun lalu cuma wacana? Tahun ini, bilang ke seseorang biar beneran jalan.',
    ucapan: [
      '2027, no more wacana!', 'Pelan-pelan juga tetap progres.', 'Main character era dimulai!',
      'Resolusi nomor satu: beneran jalan.', 'Mulai dari yang kecil dulu, yuk.', 'Gagal di Februari? Mulai lagi Maret.',
      'Aku saksinya, kamu yang jalanin.', 'Versi baru kamu lagi loading...', 'Nggak harus 1 Januari kok mulainya.',
      'Takut? Wajar. Tetap coba, ya.', 'Bilang ke orang lain, biar ada yang nagih.', 'Satu langkah aja dulu hari ini.',
      'Tahun ini giliran kamu, titik.', 'Upgrade diri, bukan ganti diri.', 'Yang penting mulai, rapi belakangan.',
    ],
  },
  suka: {
    nama: 'Suka', tombol: 'Tulis perasaanmu', ajakan: 'Udah ngetik panjang, ujungnya dihapus lagi. Kali ini, kirim beneran.',
    ucapan: [
      'Duh, deg-degan parah...', 'Daripada jadi secret admirer terus?', 'Aku yang salting, padahal bukan aku.',
      'Dia online tuh. Yakin nggak sekarang?', 'Ditolak itu sakit, penasaran lebih lama.', 'Tarik napas... ketik namanya.',
      'Udah berapa kali stalking hari ini?', 'Jujur aja, nggak usah puitis.', 'Siapa tahu dia nunggu juga.',
      'Pipiku merah duluan nih.', 'Nggak perlu sempurna, cukup jujur.', 'Kode terus, kapan bilangnya?',
      'Hatimu berisik banget, tulis aja.', 'Berani suka, berani bilang.', 'Aku pegangin, kamu yang nulis.',
    ],
  },
  maaf: {
    nama: 'Maaf', tombol: 'Tulis maafmu', ajakan: 'Gengsinya ditinggal di 2026. Mulai lagi dari satu kata: maaf.',
    ucapan: [
      'Berat ya, ngomongnya?', 'Minta maaf duluan itu keren, tahu.', 'Pelan-pelan, aku temani.',
      'Gengsi nggak bisa dipeluk.', 'Nggak usah pakai "tapi", ya.', 'Telat masih lebih baik daripada diam.',
      'Dia mungkin nunggu kamu duluan.', 'Satu kata dulu: maaf.', 'Salah itu manusiawi. Ngaku itu berani.',
      'Hujannya reda kok, nanti.', 'Tulis aja dulu, kirimnya nanti.', 'Kangen dia, kan?',
      'Kamu nggak harus menang.', 'Dimaafin atau nggak, kamu sudah jujur.', 'Yuk, lurusin yang kusut.',
    ],
  },
  terimakasih: {
    nama: 'Makasih', tombol: 'Tulis makasih', ajakan: 'Dia selalu ada, tapi kamu belum pernah bilang. Sekarang waktunya.',
    ucapan: [
      'Siapa support system kamu?', 'Satu kalimat juga udah cukup.', 'Dia pasti senyum bacanya.',
      'Ingat yang nemenin kamu pas susah?', 'Mama udah dikirimin belum?', 'Hal kecil juga layak dimakasihin.',
      'Bikin hari seseorang jadi cerah, yuk.', 'Guru favoritmu siapa?', 'Teman yang selalu bales chat, tuh.',
      'Makasih itu gratis, efeknya gede.', 'Sebut satu hal yang dia lakuin.', 'Jangan nunggu momen spesial.',
      'Aku siapin bunganya, kamu tulis.', 'Kadang orang nggak sadar dia berarti.', 'Yang masakin kamu, udah dimakasihin?',
    ],
  },
  random: {
    nama: 'Random', tombol: 'Tulis apa aja', ajakan: 'Nggak semua surat harus serius. Curhat, receh, ngajak main, bebas.',
    ucapan: [
      'Mau ngomong apa? Bebas!', 'Random thought jam 2 pagi?', 'Spill dong, aku kepo.',
      'Kirim meme versi tulisan, yuk.', 'Ajak dia mabar!', 'Aku tadi mikirin bakso. Kamu?',
      'Curhat di sini, aku nggak cepu.', 'Gosip dikit nggak apa-apa... kan?', 'Tanya dia: tim bubur diaduk?',
      'Surat ini boleh nggak penting kok.', 'Bikin dia ketawa, misi hari ini.', 'Kucing dia apa kabar?',
      'Ngajak nongkrong lewat surat, gokil.', 'Isi surat: "p". Jangan, ya.', 'Otakmu lagi buka berapa tab?',
    ],
  },
};
// Ucapan diambil acak dari tumpukan yang sudah dikocok, jadi tidak berulang sebelum semuanya keluar
let sisaUcapan = [];
const kocok = (daftar) => daftar.map((isi) => [Math.random(), isi]).sort((a, b) => a[0] - b[0]).map(([, isi]) => isi);
function gantiUcapan(tema) {
  const tadi = $('ucapan').textContent;
  if (!sisaUcapan.length) sisaUcapan = kocok(TEMA[tema].ucapan.filter((u) => u !== tadi));
  $('ucapan').textContent = sisaUcapan.pop();
}
function pilihTema(tema) {
  draf.suasana = tema;
  simpanDraf();
  isiForm();
  pakaiSuasana(tema);
  sisaUcapan = [];
  buatAmplop($('maskot'), tema);
  $('ajakan').textContent = TEMA[tema].ajakan;
  gantiUcapan(tema);
  $('ke-tulis').textContent = TEMA[tema].tombol;
  $('ke-contoh').href = '#contoh-' + tema;
  for (const b of $('pilih-tema').children) b.setAttribute('aria-pressed', b.dataset.tema === tema);
}
$('pilih-tema').replaceChildren(...Object.entries(TEMA).map(([tema, { nama }]) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.tema = tema;
  const img = new Image();
  img.alt = '';
  img.decoding = 'async';
  img.src = gambarTema(tema);
  b.append(img, nama);
  b.onclick = () => { pilihTema(tema); colek($('maskot')); };
  return b;
}));
// Kalau didiamkan, Nyumi ngomong sendiri tiap 7 detik. Pembaca layar tidak ikut diganggu.
let terakhirBicara = Date.now();
setInterval(() => {
  if ($('layar-depan').hidden || document.hidden || Date.now() - terakhirBicara < 6500) return;
  $('ucapan').setAttribute('aria-live', 'off');
  gantiUcapan(draf.suasana);
  terakhirBicara = Date.now();
}, 1000);
// Colek maskotnya: ia melompat, berganti ekspresi, dan bicara
let pulih;
$('maskot').addEventListener('click', () => {
  const tema = draf.suasana, k = $('maskot').getBoundingClientRect();
  $('ucapan').setAttribute('aria-live', 'polite');
  gantiUcapan(tema);
  terakhirBicara = Date.now();
  colek($('maskot'));
  percik(k.left + k.width / 2, k.top + k.height / 3, tema);
  pasangWajah($('maskot'), tema + '-buka');
  clearTimeout(pulih);
  pulih = setTimeout(() => { if (draf.suasana === tema) pasangWajah($('maskot'), tema); }, 1400);
});

// ---------- Layar 1: menulis ----------
const kosong = () => ({ untuk: '', dari: '', pesan: '', suasana: 'harapan', stiker: [] });
// Surat contoh ada di kode, jadi tidak ikut hilang setelah 24 jam
const SURAT_CONTOH = {
  harapan: {
    untuk: 'Nadia', dari: 'Raka',
    pesan: 'Halo Nad,\n\n2027 ini aku mau jadi new me: berani mencoba hal yang belum pernah aku lakukan.\n\nYang pertama, menulis surat ini. Yang kedua, ngajak kamu ikut lari pagi tiap Minggu. Mau?',
    stiker: [{ jenis: 'nyumi', id: 'newme', x: 82, y: 15, ukuran: 28, putar: 6 }, { jenis: 'nyumi', id: 'polossemanggi', x: 13, y: 90, ukuran: 22, putar: -8 }],
  },
  suka: {
    lagu: '1690609217', // From The Start, Laufey
    untuk: 'Dinda', dari: '',
    pesan: 'Halo Din,\n\nkamu mungkin tidak sadar, tapi tiap kamu ketawa di kelas, aku ikut senyum dari bangku belakang.\n\nAku suka kamu. Itu saja, akhirnya bilang juga.',
    stiker: [{ jenis: 'nyumi', id: 'cinta', x: 81, y: 16, ukuran: 30, putar: 5 }, { jenis: 'nyumi', id: 'malu', x: 16, y: 88, ukuran: 24, putar: -6 }],
  },
  maaf: {
    untuk: 'Bayu', dari: 'Fikri',
    pesan: 'Bay,\n\naku minta maaf soal kemarin. Aku marah karena capek, dan kamu yang kena.\n\nKalau kamu sudah siap, aku traktir kopi, ya.',
    stiker: [{ jenis: 'nyumi', id: 'maaf', x: 81, y: 16, ukuran: 30, putar: 4 }, { jenis: 'nyumi', id: 'polosteh', x: 14, y: 88, ukuran: 22, putar: -6 }],
  },
  terimakasih: {
    untuk: 'Ibu', dari: 'Sari',
    pesan: 'Ibu,\n\nterima kasih sudah selalu menyisakan lauk paling enak buat aku, lalu bilang Ibu sudah kenyang.\n\nAku baru paham sekarang.',
    stiker: [{ jenis: 'nyumi', id: 'makasih', x: 81, y: 16, ukuran: 30, putar: 5 }, { jenis: 'nyumi', id: 'polosbuket', x: 14, y: 87, ukuran: 24, putar: -8 }],
  },
};
SURAT_CONTOH.random = {
  untuk: 'Gilang', dari: 'Tio',
  pesan: 'Lang,\n\nrandom aja sih, tadi aku lihat kucing yang mukanya mirip banget sama kamu kalau baru bangun tidur.\n\nUdah, itu doang. Sabtu main, yuk?',
  stiker: [{ jenis: 'nyumi', id: 'gabut', x: 81, y: 16, ukuran: 30, putar: 5 }, { jenis: 'nyumi', id: 'ngakak', x: 16, y: 88, ukuran: 25, putar: -7 }],
};
for (const [tema, isi] of Object.entries(SURAT_CONTOH)) Object.assign(isi, { suasana: tema });
// #contoh-suka, #contoh-maaf, dan seterusnya
const ambilContoh = (id) => SURAT_CONTOH[id.replace('contoh-', '')];
const adalahContoh = (id) => id.startsWith('contoh-') && Object.hasOwn(SURAT_CONTOH, id.slice(7));
// Kalimat pembuka yang bisa diketuk di langkah Tulis
const PEMBUKA = {
  harapan: ['Di 2027, aku mau berani mencoba ', 'Versi baru dari aku itu orang yang ', 'Tolong tagih aku kalau sampai Juni aku belum '],
  suka: ['Jujur, aku udah lama mau bilang ', 'Tiap notif dari kamu masuk, aku ', 'Kamu mungkin nggak sadar, tapi '],
  maaf: ['Aku minta maaf soal ', 'Waktu itu aku gengsi buat bilang ', 'Aku kangen kita yang dulu, waktu '],
  terimakasih: ['Makasih udah nggak pergi waktu ', 'Kamu mungkin lupa, tapi waktu itu kamu ', 'Tanpa kamu, tahun ini aku nggak bakal '],
  random: ['Random banget, tapi aku kepikiran ', 'Nggak penting sih, tapi kamu harus tahu kalau ', 'Gabut nih. Kapan kita '],
};
// Dorongan kecil tepat sebelum menyegel, saat orang paling ragu.
// Kalimat harapan dan random: Liu dkk. (2022). Kalimat terimakasih: Kumar & Epley (2018).
const SEMANGAT = {
  harapan: 'Orang biasanya lebih senang dihubungi duluan daripada yang kita kira.',
  suka: 'Nggak harus puitis. Yang penting jujur, dan apa pun jawabannya, kamu sudah berani.',
  maaf: 'Nggak harus sempurna. Akui saja, tanpa kata "tapi".',
  terimakasih: 'Kita sering mengira dia bakal canggung. Padahal yang menerima biasanya lebih senang dari dugaan.',
  random: 'Orang biasanya lebih senang dihubungi duluan daripada yang kita kira.',
};
// Caption saat dibagikan. Bikin penasaran, tapi tidak membocorkan isi suratnya.
const CAPTION = {
  harapan: [
    'eh, aku nulis sesuatu buat 2027 dan ada kamu di dalemnya. buka gih 👀',
    'aku bikin janji buat 2027, kamu saksinya ya. jangan ketawa dulu 😭',
    'tahun depan aku mau berubah dikit. kamu orang pertama yang tahu nih',
    'jangan bilang siapa-siapa dulu, ini rencana 2027 aku 🤫',
  ],
  suka: [
    'bukanya pas lagi sendirian ya. serius 😭',
    'aku ngetik ini lama banget, tolong dibuka sebelum aku berubah pikiran 🙈',
    'abis baca ini jangan cuma bales "wkwk" ya',
    'ada yang mau aku bilang, tapi kalau langsung aku pasti kabur 🫠',
  ],
  maaf: [
    'aku nggak jago ngomong langsung, jadi aku tulis. baca kalau kamu udah siap ya',
    'harusnya aku bilang ini dari kemarin-kemarin. maaf baru sekarang',
    'nggak harus dibales kok. kamu baca aja aku udah lega',
    'aku kangen kita yang biasanya. ini aku tulis buat kamu',
  ],
  terimakasih: [
    'kamu pasti nggak sadar pernah ngelakuin ini buat aku. nih aku ceritain 🥹',
    'siapin tisu dikit. bukan kabar sedih kok, janji',
    'tahun ini lumayan berat, tapi ada kamu. jadi aku nulis ini 🫶',
    'lagi nggak ulang tahun, tapi kamu pantes dapet surat 💌',
  ],
  random: [
    'jangan dibuka. (buka aja sih)',
    'ini nggak penting sama sekali tapi kamu harus baca sekarang 😭',
    'aku lagi gabut terus kepikiran kamu. tanggung jawab ya',
    'isinya nggak jelas, sama kayak yang nulis 🫡',
  ],
};
const PETUNJUK = {
  harapan: 'Di 2027, hal yang belum pernah aku coba dan mau aku mulai adalah...',
  suka: 'Oke, aku mau jujur...',
  maaf: 'Aku tahu ini telat, tapi...',
  terimakasih: 'Makasih ya, udah...',
  random: 'Oke, ini random, tapi...',
};
let draf = kosong();
let terpilih = -1;   // stiker yang sedang diatur

// Draf disimpan di browser supaya tidak hilang saat halaman dimuat ulang
function simpanDraf() {
  try { localStorage.setItem('draf-nyumi-2', JSON.stringify(draf)); } catch {}
}
function muatDraf() {
  try { draf = { ...draf, ...JSON.parse(localStorage.getItem('draf-nyumi-2')) }; } catch {}
  draf.stiker = draf.stiker.filter((s) => s.jenis === 'nyumi' || s.jenis === 'giphy' || s.jenis === 'klipy'); // gambar sendiri tidak ikut tersimpan di draf
}
function isiForm() {
  for (const k of ['untuk', 'dari', 'pesan']) $(k).value = draf[k];
  hurufLain(draf.untuk, draf.dari, draf.pesan);
  document.querySelector(`#suasana [name=suasana][value=${draf.suasana}]`).checked = true;
  sesuaikanTema();
  $('suasana').hidden = true;
  terpilih = -1;
  gambarStikerTulis();
}
function sesuaikanTema() {
  $('nama-tema').textContent = TEMA[draf.suasana].nama;
  $('gambar-tema').src = gambarTema(draf.suasana);
  $('semangat').textContent = SEMANGAT[draf.suasana];
  $('pesan').placeholder = PETUNJUK[draf.suasana];
  $('pembuka').replaceChildren(...PEMBUKA[draf.suasana].map((kalimat) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = kalimat.trim() + '...';
    b.onclick = () => {
      const p = $('pesan');
      p.value = (p.value.trim() ? p.value.trimEnd() + '\n\n' : '') + kalimat;
      p.dispatchEvent(new Event('input'));
      p.focus();
    };
    return b;
  }));
}

// ----- Tiga langkah: tulis, hias, segel -----
let langkah = 1;
function keLangkah(n) {
  // Menghias dan menyegel butuh nama dan pesan yang sudah terisi
  if (n > 1 && !($('untuk').value.trim() && $('pesan').value.trim())) {
    aturLangkah(1);
    $('form-surat').reportValidity();
    return;
  }
  aturLangkah(n);
}
function aturLangkah(n) {
  langkah = n;
  $('layar-tulis').dataset.langkah = n;
  for (const b of $('langkah').children) {
    b.classList.toggle('sudah', Number(b.dataset.ke) < n);
    if (Number(b.dataset.ke) === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
  }
  pilihStiker(-1);
  aturTinggi();
  hitungSisa();
  tampilkanLagu();
  sarankan();
  if (n === 3) buatAmplop($('amplop-siap'), draf.suasana);
  scrollTo(0, 0);
}
$('ganti-tema').addEventListener('click', () => {
  $('suasana').hidden = !$('suasana').hidden;
  $('ganti-tema').setAttribute('aria-expanded', !$('suasana').hidden);
});
$('langkah').addEventListener('click', (e) => { if (e.target.dataset.ke) keLangkah(Number(e.target.dataset.ke)); });
$('lanjut').addEventListener('click', () => keLangkah(langkah + 1));
$('mundur').addEventListener('click', () => keLangkah(langkah - 1));

function aturTinggi() {
  $('pesan').style.height = 'auto';
  $('pesan').style.height = $('pesan').scrollHeight + 'px';
}

for (const k of ['untuk', 'dari', 'pesan']) {
  $(k).addEventListener('input', () => { draf[k] = $(k).value; hurufLain(draf[k]); simpanDraf(); });
}
let jeda;
$('pesan').addEventListener('input', () => {
  ubahKertas(() => {});
  clearTimeout(jeda);
  jeda = setTimeout(sarankan, 500); // tunggu berhenti mengetik
});
$('suasana').addEventListener('change', (e) => {
  draf.suasana = e.target.value;
  pakaiSuasana(draf.suasana);
  sesuaikanTema();
  simpanDraf();
  sarankan();
});

// ----- Mencari dan menyarankan stiker -----
let tab = 'stiker';
let terakhir = '';
let nomorCari = 0;
let jedaGiphy;

function tombolStiker(s) {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-label', 'Tempel ' + s.kata.join(' '));
  b.append(buatGambarStiker(s));
  b.onclick = () => tempelStiker(s);
  return b;
}
function tulisDiHasil(teks) {
  const p = document.createElement('p');
  p.textContent = teks;
  $('hasil-stiker').append(p);
}
// Yang ada di website tampil langsung, lalu hasil GIPHY menyusul di bawahnya
function tampilkanHasil(daftar, kataGiphy, judul) {
  $('judul-stiker').textContent = judul;
  const tanda = tab + kataGiphy + daftar.map((s) => s.id).join();
  if (tanda === terakhir) return; // isinya sama, tidak perlu mencari ulang
  terakhir = tanda;
  const nomor = ++nomorCari;
  clearTimeout(jedaGiphy);
  $('hasil-stiker').replaceChildren(...daftar.map(tombolStiker));
  $('hasil-stiker').scrollTop = 0;
  const kosongkah = () => { if (!$('hasil-stiker').children.length) tulisDiHasil('Tidak ada yang cocok. Coba kata lain.'); };
  if (!kataGiphy) return kosongkah();
  // Tunggu pengguna selesai mengetik, supaya kuota GIPHY hemat
  jedaGiphy = setTimeout(async () => {
    try {
      const hasil = await cariGiphy(kataGiphy);
      if (nomor !== nomorCari) return; // sudah ada pencarian yang lebih baru
      if (hasil.length) tulisDiHasil('Powered By GIPHY'); // aturan GIPHY: wajib tampil di dekat stikernya
      $('hasil-stiker').append(...hasil.map(tombolStiker));
      kosongkah();
    } catch (e) {
      if (nomor === nomorCari) tulisDiHasil(e.message + '. Pakai stiker Nyumi dulu, ya.');
    }
  }, 600);
}
function sarankan() {
  if (langkah !== 2 || $('layar-tulis').hidden) return; // panelnya belum terlihat, jadi tidak perlu digambar dulu
  $('gambar-sendiri').hidden = tab !== 'gambar';
  $('kotak-cari').hidden = tab === 'gambar';
  $('hasil-stiker').classList.toggle('daftar-lagu', tab === 'musik');
  tampilkanLagu();
  if (tab === 'gambar') return sarankanGambar();
  if (tab === 'musik') return sarankanLagu();
  const kata = $('cari-stiker').value.trim();
  if (kata) return tampilkanHasil(cariDi(STIKER_NYUMI, kata), kata, `Hasil untuk “${kata}”`);
  const konteks = bacaKonteks($('pesan').value);
  const topik = konteks?.topik || TOPIK_SUASANA[draf.suasana];
  // Semua stiker Nyumi tampil, yang paling cocok di depan
  const saran = [...new Set([...sarankan12(STIKER_NYUMI, topik, draf.suasana), ...STIKER_NYUMI])];
  tampilkanHasil(saran, '', konteks ? `Karena kamu menulis “${konteks.kata}”` : 'Hiasan untuk suratmu');
}
// Tab Musik: mencari lagu, lalu memilih satu untuk menemani suratnya
const LAGU_SEHALAMAN = 8;
let antreanLagu = [];
// Belum mengetik apa-apa: tampilkan lagu pilihan. Judulnya langsung muncul, sampulnya menyusul.
function tampilkanLaguPilihan(lanjut = false) {
  const topik = bacaKonteks($('pesan').value)?.topik || '', tanda = 'pilihan' + draf.suasana + (LAGU_TOPIK[topik] || '');
  if (tanda === terakhir && !lanjut) return; // jangan mengocok ulang selama tema dan isi suratnya sama
  if (tanda !== terakhir || !antreanLagu.length) antreanLagu = susunLagu(draf.suasana, topik);
  terakhir = tanda;
  const nomor = ++nomorCari, daftar = antreanLagu.splice(0, LAGU_SEHALAMAN), tombol = daftar.map(tombolLagu);
  clearTimeout(jedaGiphy);
  const lain = document.createElement('button');
  lain.type = 'button';
  lain.className = 'cari-ulang';
  lain.textContent = 'Lagu lain';
  lain.onclick = () => tampilkanLaguPilihan(true);
  $('hasil-stiker').replaceChildren(...tombol, lain);
  $('hasil-stiker').scrollTop = 0;
  if (!MUSIK_BISA) tulisDiHasil('Pratinjau ini tanpa suara. Di website aslinya, semua lagu bisa dicari dan diputar.');
  lengkapiLagu(daftar).then(() => {
    if (nomor === nomorCari) daftar.forEach((l, i) => { if (l.sampul) tombol[i].querySelector('img').src = l.sampul; });
  }).catch(console.error); // tanpa sampul pun lagunya tetap bisa dipilih
}
function sarankanLagu(segera = false) {
  const ketik = $('cari-stiker').value.trim(), kata = ketik;
  $('judul-stiker').textContent = draf.lagu ? 'Lagu untuk suratmu' : ketik.length > 1 ? `Lagu “${ketik}”` : 'Satu lagu buat nemenin suratmu';
  if (ketik.length < 2) return tampilkanLaguPilihan();
  const tanda = 'musik' + kata.toLowerCase();
  if (tanda === terakhir) return;
  terakhir = tanda;
  const nomor = ++nomorCari;
  clearTimeout(jedaGiphy);
  const isi = (...anak) => { if (nomor === nomorCari) { $('hasil-stiker').replaceChildren(...anak); $('hasil-stiker').scrollTop = 0; } };
  isi();
  tulisDiHasil('Mencari lagu...');
  // Tunggu selesai mengetik, supaya jatah pencariannya tidak cepat habis
  jedaGiphy = setTimeout(async () => {
    try {
      const daftar = await cariLagu(kata);
      isi(...daftar.map(tombolLagu));
      if (nomor === nomorCari) tulisDiHasil(!MUSIK_BISA ? 'Pratinjau ini hanya mencari di lagu pilihan. Di website aslinya, semua lagu bisa dicari.' : daftar.length ? 'Hasil dari Apple Music' : 'Lagunya nggak ketemu. Coba judul atau penyanyi lain.');
    } catch {
      isi();
      if (nomor !== nomorCari) return;
      terakhir = ''; // boleh dicoba lagi dengan kata yang sama
      tulisDiHasil('Lagunya belum bisa dicari. Mungkin internetnya putus.');
      const ulang = document.createElement('button');
      ulang.type = 'button';
      ulang.className = 'cari-ulang';
      ulang.textContent = 'Coba lagi';
      ulang.onclick = () => sarankanLagu(true);
      $('hasil-stiker').append(ulang);
    }
  }, segera ? 0 : 500);
}
function tombolLagu(lagu) {
  const b = document.createElement('button'), img = new Image(), judul = document.createElement('b'), artis = document.createElement('span');
  b.type = 'button';
  b.dataset.lagu = lagu.id;
  b.setAttribute('aria-pressed', draf.lagu?.id === lagu.id);
  img.alt = '';
  img.decoding = 'async';
  img.loading = 'lazy';
  img.onerror = () => { img.onerror = null; img.src = SAMPUL_KOSONG; };
  img.src = lagu.sampul || SAMPUL_KOSONG;
  judul.textContent = lagu.judul;
  artis.textContent = lagu.artis;
  b.append(img, judul, artis);
  b.onclick = () => pilihLagu(lagu);
  return b;
}
function pilihLagu(lagu) {
  draf.lagu = lagu;
  simpanDraf();
  tampilkanLagu(true); // langsung diputar, tidak perlu menekan dua kali
  $('judul-stiker').textContent = lagu ? 'Lagu untuk suratmu' : 'Satu lagu buat nemenin suratmu';
  for (const b of $('hasil-stiker').querySelectorAll('[data-lagu]')) b.setAttribute('aria-pressed', b.dataset.lagu === lagu?.id);
  if (lagu) $('lagu-terpilih').scrollIntoView({ block: 'nearest', behavior: tenang.matches ? 'auto' : 'smooth' });
}
// Memasang pemutar. Pemutar yang tidak terlihat dibuang, supaya lagunya ikut berhenti.
// "lagu" bisa data lengkap (di halaman tulis) atau hanya nomornya (di halaman penerima).
function pasangPemutar(kotak, lagu, langsung = false) {
  const tempat = kotak.querySelector('.tempat-pemutar'), id = lagu?.id || lagu || '';
  const terus = kotak.id === 'lagu-baca'; // di surat yang diterima, lagunya diulang sampai dijeda
  kotak.hidden = !id;
  if ((tempat.dataset.untuk || '') === id) {
    if (langsung && MUSIK_BISA) tempat.firstElementChild?.tekan?.(); // lagu yang sama ditekan lagi = jeda atau lanjut
    return;
  }
  tempat.dataset.untuk = id;
  tempat.firstElementChild?.hentikan?.();
  tempat.replaceChildren(...(id ? [lagu.cuplikan || (lagu.judul && !MUSIK_BISA) ? buatPemutar(lagu, terus) : pemutarDariNomor(id, langsung, terus)] : []));
  if (langsung && MUSIK_BISA) tempat.firstElementChild?.tekan?.();
}
function tampilkanLagu(langsung = false) {
  const terlihat = tab === 'musik' && langkah === 2 && !$('layar-tulis').hidden;
  pasangPemutar($('lagu-terpilih'), terlihat ? draf.lagu : '', langsung);
  $('ringkas-lagu').textContent = draf.lagu ? `Dikirim bareng lagu “${draf.lagu.judul}” dari ${draf.lagu.artis}` : '';
}
$('hapus-lagu').addEventListener('click', () => pilihLagu(null));

// Tab Foto: satu tempat untuk semua gambar milik pengguna.
// Foto biasa masuk ke Nyumi Instant (tumpukan polaroid, maksimal 3). Gambar transparan, GIF,
// dan foto yang diubah jadi stiker tidak ikut dihitung di sana.
const MAKS_FOTO = 3;
const MAKS_KIRIM = 4.2 * 1024 * 1024; // satu surat beserta semua gambarnya, batas Vercel 4,5 MB
const jumlahFoto = () => draf.stiker.filter((s) => s.bingkai).length;
function sarankanGambar() {
  const isi = jumlahFoto(), penuh = isi >= MAKS_FOTO;
  $('judul-stiker').textContent = isi ? `Nyumi Instant ${isi}/${MAKS_FOTO}` : 'Tambah foto';
  $('tempat-unggah').classList.toggle('penuh', penuh);
  $('pilih-gambar').disabled = penuh;
  $('ajak-unggah').textContent = penuh ? 'Sudah 3 foto' : 'Pilih foto atau gambar';
  $('batas-unggah').textContent = penuh ? 'Mau nambah? Jadikan satu stiker atau hapus' : 'Maksimal 10 MB';
  clearTimeout(jedaGiphy);
  nomorCari++;
  terakhir = '';
  $('hasil-stiker').replaceChildren();
}
let nomorGambar = 0;
async function tambahGambar(file) {
  try {
    if (file.size > MAKS_ASLI) throw new Error('Gambarnya lebih dari 10 MB. Pilih yang lebih kecil.');
    const { isi, bingkai } = await siapkanGambar(file).catch(() => { throw new Error('Gambar ini tidak bisa dibaca. Coba JPG, PNG, atau GIF.'); });
    if (bingkai && jumlahFoto() >= MAKS_FOTO) throw new Error('Nyumi Instant sudah 3/3. Jadikan satu stiker atau hapus dulu.');
    const terpakai = [...alamatGambar.values()].reduce((n, g) => n + g.length, 0);
    if (terpakai + isi.length > MAKS_KIRIM) throw new Error('Gambarnya sudah terlalu berat untuk satu surat. Hapus satu dulu.');
    const id = `g${Date.now().toString(36)}${++nomorGambar}`;
    if (!tempelStiker({ jenis: 'gambar', id, bingkai }, () => alamatGambar.set(id, isi))) return;
    if (tab === 'gambar') sarankanGambar();
  } catch (e) {
    $('judul-stiker').textContent = e.message;
  }
}
// Beberapa foto bisa dipilih sekaligus, diproses satu per satu
$('pilih-gambar').addEventListener('change', async (e) => {
  const daftar = [...e.target.files];
  e.target.value = '';
  for (const file of daftar) await tambahGambar(file);
});
// Di laptop, gambar juga bisa diseret ke sini atau ditempel dengan Ctrl+V
const ambilGambar = (data) => [...data.files].find((f) => f.type.startsWith('image/'));
document.addEventListener('paste', (e) => {
  const file = ambilGambar(e.clipboardData);
  if (!file || $('layar-tulis').hidden) return;
  e.preventDefault();
  tambahGambar(file);
});
for (const jenis of ['dragover', 'dragleave', 'drop']) {
  $('tempat-unggah').addEventListener(jenis, (e) => {
    e.preventDefault();
    $('tempat-unggah').classList.toggle('diseret', jenis === 'dragover');
    const file = jenis === 'drop' && ambilGambar(e.dataTransfer);
    if (file) tambahGambar(file);
  });
}

$('cari-stiker').addEventListener('input', sarankan);
$('cari-stiker').addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
$('tab-stiker').addEventListener('click', (e) => {
  if (!e.target.dataset.tab) return;
  tab = e.target.dataset.tab;
  $('cari-stiker').value = '';
  $('cari-stiker').placeholder = tab === 'musik' ? 'Judul lagu atau penyanyi' : 'Cari, misalnya: peluk';
  $('cari-stiker').setAttribute('aria-label', tab === 'musik' ? 'Cari lagu' : 'Cari stiker');
  for (const b of $('tab-stiker').children) b.setAttribute('aria-pressed', b.dataset.tab === tab);
  sarankan();
});

// ----- Menempel dan mengatur stiker -----
// Setengah lebar stiker dalam persen lebar kertas, sudah termasuk sudutnya saat diputar.
// Dipakai supaya stiker selalu utuh di dalam kertas dan tidak terpotong.
function setengah(s) {
  const sudut = s.putar * Math.PI / 180;
  return Math.min(50, s.ukuran / 2 * (Math.abs(Math.cos(sudut)) + Math.abs(Math.sin(sudut))));
}
function posisikan(el, s) {
  el.style.setProperty('--x', s.x + '%');
  el.style.setProperty('--y', s.y + '%');
  el.style.setProperty('--h', setengah(s)); // batasnya dihitung di style.css
  el.style.setProperty('--u', s.ukuran);
  el.style.setProperty('--putar', s.putar + 'deg');
}
// Stiker melayang bebas di atas kertas. Foto (bingkai) menjadi bagian dari surat, di antara
// tulisan dan nama pengirim, jadi tempatnya selalu sama saat ditulis maupun dibuka.
const ruangFoto = (wadah) => wadah.closest('.kertas').querySelector('.ruang-foto');
function gambarStiker(wadah, daftar, tag) {
  const bertumpuk = daftar.filter((s) => s.bingkai).length > 1;
  const elemen = daftar.map((s) => {
    const tombol = tag === 'button' || (s.bingkai && bertumpuk); // tumpukan bisa ditekan penerima juga
    const el = document.createElement(tombol ? 'button' : tag);
    el.className = s.bingkai ? 'stiker bingkai' : 'stiker';
    if (tombol) el.type = 'button';
    el.dataset.id = s.id;
    el.append(buatGambarStiker(s) || '');
    posisikan(el, s);
    return el;
  });
  const ruang = ruangFoto(wadah);
  wadah.replaceChildren(...elemen.filter((_, i) => !daftar[i].bingkai));
  ruang.replaceChildren(...elemen.filter((_, i) => daftar[i].bingkai));
  if (bertumpuk) {
    const titik = document.createElement('p');
    titik.className = 'penunjuk';
    ruang.append(titik);
  }
  susunTumpukan(ruang);
  return elemen;
}
// ----- Tumpukan foto: ditekan, foto teratas pindah ke belakang, berputar terus -----
const kartuFoto = (ruang) => [...ruang.querySelectorAll('.bingkai')];
const TUMPUK = [['0deg', '0%', '0%'], ['8deg', '7%', '-2%'], ['-9deg', '-7%', '1%']]; // depan, tengah, belakang
function susunTumpukan(ruang) {
  const kartu = kartuFoto(ruang);
  const atas = Math.max(0, kartu.findIndex((k) => k.dataset.id === ruang.dataset.atas));
  kartu.forEach((k, i) => {
    const lapis = (i - atas + kartu.length) % kartu.length;
    const [putar, x, y] = TUMPUK[lapis] || TUMPUK[2];
    k.style.setProperty('--r', putar);
    k.style.setProperty('--gx', x);
    k.style.setProperty('--gy', y);
    k.style.zIndex = k.dataset.pindah ? 9 : kartu.length - lapis;
    k.tabIndex = lapis ? -1 : 0;
    if (kartu.length > 1) k.setAttribute('aria-label', `Foto ${i + 1} dari ${kartu.length}, tekan untuk foto berikutnya`);
  });
  const penunjuk = ruang.querySelector('.penunjuk');
  if (!penunjuk) return;
  if (!ruang.dataset.pernah) penunjuk.textContent = 'Ketuk fotonya';
  else penunjuk.replaceChildren(...kartu.map((_, i) => { const t = document.createElement('i'); t.classList.toggle('kini', i === atas); return t; }));
}
function fotoBerikutnya(ruang) {
  const kartu = kartuFoto(ruang);
  if (kartu.length < 2) return;
  const atas = Math.max(0, kartu.findIndex((k) => k.dataset.id === ruang.dataset.atas));
  const pergi = kartu[atas];
  ruang.dataset.pernah = '1';
  ruang.dataset.atas = kartu[(atas + 1) % kartu.length].dataset.id;
  const awal = getComputedStyle(pergi).transform;
  if (tenang.matches) return susunTumpukan(ruang);
  // Geser ke samping dulu di atas yang lain, baru menyelip ke belakang
  pergi.dataset.pindah = '1';
  susunTumpukan(ruang);
  setTimeout(() => { delete pergi.dataset.pindah; susunTumpukan(ruang); }, 190);
  const samping = `translate(${atas % 2 ? -58 : 58}%, -5%) rotate(${atas % 2 ? -17 : 17}deg)`;
  pergi.animate([{ transform: awal }, { transform: samping, offset: 0.45 }, {}], { duration: 430, easing: 'cubic-bezier(.4, 0, .3, 1)' });
}
ruangFoto($('stiker-baca')).addEventListener('click', (e) => { if (e.target.closest('.bingkai')) fotoBerikutnya(ruangFoto($('stiker-baca'))); });
let elemenTulis = []; // urutannya sama dengan draf.stiker
function gambarStikerTulis() {
  elemenTulis = gambarStiker($('stiker-tulis'), draf.stiker, 'button');
  elemenTulis.forEach((el, i) => {
    el.addEventListener('focus', () => pilihStiker(i));
    if (draf.stiker[i].bingkai) { // foto diam di tempatnya, cukup bisa dipilih
      if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', 'Foto');
      el.addEventListener('click', () => {
        const ruang = ruangFoto($('stiker-tulis'));
        fotoBerikutnya(ruang);
        pilihStiker(kartuFoto(ruang).length > 1 ? draf.stiker.findIndex((s) => s.id === ruang.dataset.atas) : i); // tombol di bawah berlaku untuk foto teratas
      });
      return;
    }
    el.setAttribute('aria-label', `Stiker ${i + 1}, geser dengan tombol panah`);
    el.addEventListener('pointerdown', (e) => geserStiker(e, el, i));
    el.addEventListener('keydown', (e) => {
      const arah = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
      if (!arah) return;
      e.preventDefault();
      pindahkan(el, draf.stiker[i], draf.stiker[i].x + arah[0], draf.stiker[i].y + arah[1]);
    });
  });
  pilihStiker(terpilih);
}
function pilihStiker(i) {
  terpilih = i;
  elemenTulis.forEach((el, n) => el.classList.toggle('dipilih', n === i));
  $('alat-stiker').hidden = i < 0;
  const tombol = document.querySelector('[data-aksi=bingkai]'), s = draf.stiker[i];
  tombol.hidden = s?.jenis !== 'gambar';
  tombol.disabled = !s?.bingkai && jumlahFoto() >= MAKS_FOTO; // tumpukannya sudah penuh
  tombol.textContent = s?.bingkai ? 'Stiker' : tombol.disabled ? `Foto ${MAKS_FOTO}/${MAKS_FOTO}` : 'Foto';
  tombol.setAttribute('aria-label', s?.bingkai ? 'Jadikan stiker' : 'Jadikan foto');
}
function pindahkan(el, s, x, y) {
  const kertas = $('stiker-tulis'), h = setengah(s);
  const hy = Math.min(50, h * kertas.clientWidth / kertas.clientHeight);
  s.x = Math.min(100 - h, Math.max(h, x));
  s.y = Math.min(100 - hy, Math.max(hy, y));
  posisikan(el, s);
  simpanDraf();
}
function geserStiker(e, el, i) {
  pilihStiker(i);
  const s = draf.stiker[i], kotak = $('stiker-tulis').getBoundingClientRect();
  const awal = { x: s.x, y: s.y, px: e.clientX, py: e.clientY };
  el.setPointerCapture(e.pointerId);
  el.onpointermove = (g) => pindahkan(el, s,
    awal.x + (g.clientX - awal.px) / kotak.width * 100,
    awal.y + (g.clientY - awal.py) / kotak.height * 100);
  el.onpointerup = el.onpointercancel = () => { el.onpointermove = null; };
}
// Menjaga stiker tetap di tempatnya saat kertas memanjang atau memendek, misalnya karena
// tulisan bertambah atau foto ditambahkan. Yang menempel di foto ikut bergerak bersama fotonya.
function ubahKertas(ubah) {
  const kertas = $('stiker-tulis'), ruang = ruangFoto(kertas);
  const ukur = () => ({ tinggi: kertas.clientHeight, atas: ruang.offsetTop, foto: ruang.offsetHeight });
  const lama = ukur();
  const titik = new Map(draf.stiker.map((s) => [s, s.y / 100 * lama.tinggi]));
  ubah();
  gambarStikerTulis();
  aturTinggi();
  const baru = ukur();
  if (!lama.tinggi || !baru.tinggi) return; // kertasnya sedang tidak tampil
  let menepi = 0;
  draf.stiker.forEach((s, i) => {
    if (s.bingkai || !titik.has(s)) return;
    const y = titik.get(s);
    // Baris kosong hilang saat foto masuk: stiker yang tadi di sana berjajar di kiri dan kanan foto
    if (baru.foto > lama.foto && y < lama.atas && y > baru.atas) {
      const separuh = s.ukuran / 200 * kertas.clientWidth;
      s.x = [15, 85][menepi % 2];
      s.y = Math.min(baru.tinggi - separuh, baru.atas + separuh * (1 + 1.8 * Math.floor(menepi++ / 2))) / baru.tinggi * 100;
      return posisikan(elemenTulis[i], s);
    }
    const geser = y < lama.atas ? 0 : y < lama.atas + lama.foto ? baru.atas - lama.atas : baru.tinggi - lama.tinggi;
    s.y = Math.min(100, (y + geser) / baru.tinggi * 100);
    posisikan(elemenTulis[i], s);
  });
}
// Mencari ujung bawah tulisan, supaya hiasan baru tidak mendarat di atasnya
function ujungTulisan() {
  const kotak = $('pesan'), gaya = getComputedStyle(kotak), tiruan = document.createElement('div');
  Object.assign(tiruan.style, { position: 'absolute', visibility: 'hidden', width: kotak.clientWidth + 'px', font: gaya.font, lineHeight: gaya.lineHeight, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' });
  tiruan.textContent = kotak.value;
  kotak.after(tiruan);
  const ujung = kotak.offsetTop + tiruan.offsetHeight;
  tiruan.remove();
  return ujung;
}
// Stiker baru berjajar di bawah tulisan, atau di kiri-kanan kalau ada foto
function letakkanStiker(s) {
  const kertas = $('stiker-tulis'), lain = draf.stiker.filter((l) => l !== s && !l.bingkai).length;
  const kolom = draf.stiker.some((l) => l.bingkai) ? [15, 85] : [24, 50, 76];
  const separuh = s.ukuran / 200 * kertas.clientWidth;
  s.x = kolom[lain % kolom.length];
  s.y = Math.min(kertas.clientHeight - separuh, ujungTulisan() + separuh * (1.05 + 1.5 * Math.floor(lain / kolom.length))) / kertas.clientHeight * 100;
}
const FOTO = { bingkai: true, ukuran: 54, putar: -3 };
function tempelStiker({ jenis, id, bingkai = false }, sebelum) {
  if (draf.stiker.length >= 10) { $('judul-stiker').textContent = 'Sudah 10 hiasan. Hapus satu dulu.'; return false; }
  sebelum?.();
  const s = { jenis, id, x: 50, y: 50, ukuran: 26, putar: 0, ...(bingkai && FOTO) };
  const fotoLain = draf.stiker.find((l) => l.bingkai);
  if (bingkai) {
    if (fotoLain) s.ukuran = fotoLain.ukuran; // satu tumpukan, satu ukuran
    ruangFoto($('stiker-tulis')).dataset.atas = id; // yang baru di paling atas
  }
  terpilih = draf.stiker.length;
  ubahKertas(() => draf.stiker.push(s));
  if (!bingkai) letakkanStiker(s);
  gambarStikerTulis();
  elemenTulis.at(-1).classList.add('baru');
  simpanDraf();
  return true;
}
$('alat-stiker').addEventListener('click', (e) => {
  const aksi = e.target.dataset.aksi, s = draf.stiker[terpilih];
  if (!aksi || !s) return;
  const ruang = ruangFoto($('stiker-tulis'));
  ubahKertas(() => {
    if (aksi === 'hapus') {
      draf.stiker.splice(terpilih, 1);
      alamatGambar.delete(s.id);
      terpilih = -1;
    }
    if (aksi === 'bingkai') {
      const lain = draf.stiker.find((l) => l !== s && l.bingkai);
      Object.assign(s, s.bingkai ? { bingkai: false, ukuran: 34, putar: 0 } : { ...FOTO, ukuran: lain?.ukuran || FOTO.ukuran });
      if (s.bingkai) ruang.dataset.atas = s.id;
    }
    // Ukuran berlaku untuk seluruh tumpukan foto
    const kena = s.bingkai ? draf.stiker.filter((l) => l.bingkai) : [s];
    if (aksi === 'kecil') kena.forEach((l) => { l.ukuran = Math.max(10, l.ukuran - 5); });
    if (aksi === 'besar') kena.forEach((l) => { l.ukuran = Math.min(80, l.ukuran + 5); });
    if (aksi === 'putar') s.putar = s.putar >= 165 ? s.putar - 345 : s.putar + 15;
  });
  if ((aksi === 'hapus' || aksi === 'bingkai') && tab === 'gambar') sarankanGambar(); // hitungan 3/3 ikut berubah
  if (aksi === 'bingkai' && !s.bingkai) letakkanStiker(s);
  gambarStikerTulis();
  simpanDraf();
});
$('pesan').addEventListener('focus', () => pilihStiker(-1));

// ----- Gambar: dikecilkan dulu di browser supaya cepat dan hemat -----
const MAKS_ASLI = 10 * 1024 * 1024;  // yang boleh dipilih
const MAKS_HASIL = 450 * 1024;       // setelah dikompres

function adaTransparan(gambar) {
  const kecil = document.createElement('canvas');
  kecil.width = kecil.height = 48;
  const ctx = kecil.getContext('2d');
  ctx.drawImage(gambar, 0, 0, 48, 48);
  const titik = ctx.getImageData(0, 0, 48, 48).data;
  for (let i = 3; i < titik.length; i += 4) if (titik[i] < 200) return true;
  return false;
}
async function siapkanGambar(file) {
  // GIF kecil dikirim apa adanya supaya tetap bergerak
  if (file.type === 'image/gif' && file.size <= 500 * 1024) {
    const isi = await new Promise((selesai, gagal) => {
      const r = new FileReader();
      r.onload = () => selesai(r.result);
      r.onerror = gagal;
      r.readAsDataURL(file);
    });
    return { isi, bingkai: false };
  }
  const gambar = await createImageBitmap(file);
  const transparan = adaTransparan(gambar);
  const kanvas = document.createElement('canvas');
  // Mulai dari kualitas terbaik, turun sedikit demi sedikit sampai cukup kecil
  for (const [sisi, mutu] of transparan ? [[520, 0.85], [360, 0.8], [240, 0.8]] : [[1100, 0.84], [1000, 0.72], [800, 0.65], [600, 0.55]]) {
    const skala = Math.min(1, sisi / Math.max(gambar.width, gambar.height));
    kanvas.width = Math.max(1, Math.round(gambar.width * skala));
    kanvas.height = Math.max(1, Math.round(gambar.height * skala));
    kanvas.getContext('2d').drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
    const isi = kanvas.toDataURL(transparan ? 'image/webp' : 'image/jpeg', mutu);
    if (isi.length * 0.75 <= MAKS_HASIL) return { isi, bingkai: !transparan };
  }
  throw new Error('masih terlalu besar');
}

// ----- Menyegel surat -----
const tulisWaktu = (w) => new Date(w).toLocaleString('id-ID', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const buatLink = (hash) => location.href.split('#')[0] + hash;
// Di website asli linknya pendek: nyumi.vercel.app/kR7mPq2x
const linkSurat = (id) => MODE_DEMO ? buatLink('#s-' + id) : `${location.origin}/${id}`;
// Surat yang baru disegel diingat selama tab ini terbuka. Jadi linknya tidak hilang
// kalau pengirim menekan Kembali atau memuat ulang halaman.
let terakhirDisegel = null;
function simpanTerakhir(surat) {
  terakhirDisegel = surat;
  try { sessionStorage.setItem('surat-terakhir', JSON.stringify(surat)); } catch {}
}
function suratTerakhir() {
  try { terakhirDisegel ||= JSON.parse(sessionStorage.getItem('surat-terakhir')); } catch {}
  return terakhirDisegel && new Date(terakhirDisegel.berlaku_sampai) > new Date() ? terakhirDisegel : null;
}
function buatCaption({ suasana, terkunci }, selain = '') {
  const pilihan = CAPTION[suasana].filter((c) => !selain.startsWith(c));
  return pilih(pilihan) + (terkunci ? '\npsst, suratnya dikunci. kodenya tanya aku 🤫' : '');
}
function tampilkanSelesai(surat) {
  pakaiSuasana(surat.suasana);
  $('batas-selesai').textContent = tulisWaktu(surat.berlaku_sampai);
  $('nama-selesai').textContent = surat.untuk;
  $('coba-surat').href = '#s-' + surat.id;
  $('coba-balasan').href = '#b-' + surat.kunci;
  $('link-surat').value = linkSurat(surat.id);
  $('link-balasan').value = buatLink('#b-' + surat.kunci);
  $('caption').value = surat.caption;
  $('pilihan-bagi').hidden = true;
  buatAmplop($('amplop-selesai'), surat.suasana);
  tampilkan('selesai');
  sesuaikanKotak($('caption'));
}
$('acak-caption').addEventListener('click', () => {
  const surat = suratTerakhir();
  if (!surat) return;
  $('caption').value = surat.caption = buatCaption(surat, $('caption').value);
  sesuaikanKotak($('caption'));
  simpanTerakhir(surat);
});
$('caption').addEventListener('input', () => {
  const surat = suratTerakhir();
  if (surat) simpanTerakhir({ ...surat, caption: $('caption').value });
});
$('form-surat').addEventListener('submit', (e) => {
  e.preventDefault();
  if (langkah < 3) return keLangkah(langkah + 1); // tombol Enter
  kerjakan($('kirim'), 'salah-tulis', async () => {
    // Foto yang sekarang di paling atas juga menjadi yang pertama dilihat penerima
    const ruang = ruangFoto($('stiker-tulis')), foto = draf.stiker.filter((s) => s.bingkai);
    const awal = Math.max(0, foto.findIndex((s) => s.id === ruang.dataset.atas));
    const stiker = [...draf.stiker.filter((s) => !s.bingkai), ...foto.slice(awal), ...foto.slice(0, awal)];
    const hasil = await api('surat', { ...draf, stiker, lagu: draf.lagu?.id, kode: $('kode').value, gambar: Object.fromEntries(alamatGambar) });
    const surat = { ...hasil, untuk: draf.untuk.trim(), suasana: draf.suasana, terkunci: Boolean($('kode').value.trim()) };
    surat.caption = buatCaption(surat);
    simpanTerakhir(surat);
    draf = { ...kosong(), suasana: draf.suasana }; // surat berikutnya mulai dari tema yang sama
    alamatGambar.clear();
    delete ruang.dataset.atas;
    delete ruang.dataset.pernah;
    $('kode').value = '';
    isiForm();
    simpanDraf();
    aturLangkah(1);
    history.pushState(null, '', '#selesai'); // tombol Kembali dari surat akan pulang ke halaman ini
    tampilkanSelesai(surat);
    await animasiSegel($('amplop-selesai'));
    const k = $('amplop-selesai').getBoundingClientRect();
    if (!tenang.matches && !$('layar-selesai').hidden) EFEK_TEMA[document.body.dataset.suasana](k.left + k.width / 2, k.top + k.height / 2);
  });
});
// Membagikan: caption dan link selalu jadi satu teks, supaya captionnya tidak hilang di aplikasi mana pun
const isiBagikan = () => `${$('caption').value.trim()}\n${$('link-surat').value}`.trim();
$('bagikan').addEventListener('click', async () => {
  if (navigator.share) {
    try { await navigator.share({ text: isiBagikan() }); return; } catch (e) { if (e.name === 'AbortError') return; } // dibatalkan pengguna
  }
  // Perangkat tanpa menu Bagikan: tampilkan pilihan sendiri
  $('pilihan-bagi').hidden = !$('pilihan-bagi').hidden;
});
for (const [id, alamat] of [['bagi-wa', (t) => 'https://wa.me/?' + new URLSearchParams({ text: t })], ['bagi-telegram', () => 'https://t.me/share/url?' + new URLSearchParams({ url: $('link-surat').value, text: $('caption').value.trim() })], ['bagi-x', (t) => 'https://x.com/intent/post?' + new URLSearchParams({ text: t })]]) {
  $(id).addEventListener('click', () => { $(id).href = alamat(isiBagikan()); }); // diisi saat diklik, mengikuti caption terbaru
}
$('bagi-salin').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(isiBagikan());
    $('bagi-salin').textContent = 'Tersalin';
    setTimeout(() => { $('bagi-salin').textContent = 'Salin semua'; }, 1500);
  } catch { $('caption').select(); }
});
document.querySelectorAll('[data-salin]').forEach((tombol) => tombol.addEventListener('click', async () => {
  const kolom = $(tombol.dataset.salin);
  try {
    await navigator.clipboard.writeText(kolom.value);
    tombol.textContent = 'Tersalin';
    setTimeout(() => { tombol.textContent = 'Salin'; }, 1500);
  } catch { kolom.select(); }
}));

// ---------- Layar 3: penerima membuka surat ----------
let suratIni = { id: '', kode: '', terkunci: false };

async function siapkanAmplop(id) {
  const alamat = location.hash;
  const info = adalahContoh(id) ? ambilContoh(id) : await api('intip', { id }, id === idAwal && intipAwal);
  intipAwal = null; // hanya dipakai sekali
  hurufLain(info.untuk);
  if (location.hash !== alamat) return; // sudah pindah halaman selagi menunggu
  suratIni = { id, kode: '', terkunci: Boolean(info.terkunci) };
  pakaiSuasana(info.suasana);
  $('sapaan').textContent = `Ada surat untuk ${info.untuk}`;
  $('amplop').className = '';
  buatAmplop($('amplop'), info.suasana);
  $('amplop').disabled = false;
  $('petunjuk').hidden = false;
  $('petunjuk').textContent = 'Ketuk aku!';
  $('form-kode').hidden = true;
  $('kode-buka').value = $('salah-buka').textContent = '';
  $('tertutup').hidden = false;
  $('terbuka').hidden = true;
  tampilkan('surat');
  siapkanTulisan();
  if (!suratIni.terkunci) mainLaluBuka(); // surat berkode menunggu kodenya benar dulu
}
// Babak 1 di amplop.js: penerima "bermain" dengan amplopnya sebelum terbuka
function mainAmplop() {
  batalMain.abort();
  batalMain = new AbortController();
  $('petunjuk').hidden = false;
  return mainkanAmplop($('amplop'), document.body.dataset.suasana, (kata) => { $('petunjuk').textContent = kata; }, batalMain.signal);
}
async function mainLaluBuka() {
  const surat = suratIni;
  await mainAmplop();
  if (suratIni !== surat) return;
  surat.siap = true; // kalau internetnya putus, cukup ketuk sekali lagi
  await kerjakan($('amplop'), 'salah-buka', bukaSurat);
  if (suratIni === surat && $('salah-buka').textContent) $('petunjuk').textContent = 'Ketuk sekali lagi, ya';
}
async function bukaSurat() {
  const surat = suratIni, id = surat.id, terakhir = suratTerakhir();
  // Pengirim yang melihat suratnya sendiri tidak dihitung "sudah dibuka"
  const kunci = terakhir?.id === id ? terakhir.kunci : undefined;
  $('amplop').classList.add('menunggu');
  const isi = adalahContoh(id) ? ambilContoh(id) : await api('buka', { id, kode: surat.kode, kunci }).finally(() => $('amplop').classList.remove('menunggu'));
  $('amplop').classList.remove('menunggu');
  if (suratIni !== surat) return;
  hurufLain(isi.untuk, isi.pesan, isi.dari);
  $('isi-untuk').textContent = `Untuk ${isi.untuk},`;
  // Baris kosong di akhir ikut ditampilkan, supaya tinggi kertasnya sama dengan saat ditulis
  $('isi-pesan').textContent = isi.pesan + (isi.pesan.endsWith('\n') ? '\u200b' : ''); // textContent = selalu teks biasa, jadi aman
  $('isi-dari').textContent = 'Dari ' + (isi.dari || 'seseorang');
  // Kalau GIPHY gagal, suratnya tetap terbuka tanpa stiker itu
  await siapkanGiphy(isi.stiker).catch(console.error);
  for (const [nama, alamat] of Object.entries(isi.gambar || {})) if (alamat) alamatGambar.set(nama, alamat);
  const ruangBaca = ruangFoto($('stiker-baca'));
  delete ruangBaca.dataset.atas;
  delete ruangBaca.dataset.pernah;
  gambarStiker($('stiker-baca'), isi.stiker, 'span');
  for (const nama of Object.keys(isi.gambar || {})) alamatGambar.delete(nama); // jangan muncul di halaman tulis
  const ada = (jenis) => isi.stiker.some((x) => x.jenis === jenis);
  $('sumber-baca').textContent = ada('giphy') ? 'Powered By GIPHY' : '';
  $('form-balas').hidden = $('ajak-tulis').hidden = adalahContoh(id);
  $('habis-contoh').hidden = !adalahContoh(id);
  $('info-baca').hidden = adalahContoh(id);
  $('info-baca').textContent = adalahContoh(id) ? ''
    : `Surat ini hilang pada ${tulisWaktu(isi.berlaku_sampai)}. ` + (kunci ? 'Kamu melihatnya sebagai pengirim, jadi belum dihitung dibuka.' : 'Pengirim bisa melihat bahwa kamu sudah membukanya.');
  $('form-kode').hidden = true;
  siapkanBalas();
  if (surat.terkunci) {
    surat.benar = true;
    $('amplop').focus({ preventScroll: true });
    await mainAmplop();
  }
  if (suratIni !== surat) return;
  await animasiBuka($('amplop'), isi.suasana); // ceritanya berbeda tiap tema, lihat amplop.js
  if (suratIni !== surat || $('layar-surat').hidden) return;
  $('tertutup').hidden = true;
  $('terbuka').hidden = false;
  pasangPemutar($('lagu-baca'), isi.lagu);
  scrollTo(0, 0);
}
$('amplop').addEventListener('click', () => {
  if (suratIni.terkunci && !suratIni.benar) {
    $('petunjuk').hidden = true;
    $('form-kode').hidden = false;
    $('kode-buka').focus();
  } else if (suratIni.siap) kerjakan($('amplop'), 'salah-buka', bukaSurat);
});
$('form-kode').addEventListener('submit', (e) => {
  e.preventDefault();
  suratIni.kode = $('kode-buka').value;
  kerjakan(e.submitter || $('amplop'), 'salah-buka', bukaSurat);
});

// Dari surat contoh, langsung menulis dengan tema yang sama
$('tulis-tema-ini').addEventListener('click', () => { draf.suasana = document.body.dataset.suasana; simpanDraf(); isiForm(); aturLangkah(1); });

const tombolBalas = document.querySelector('#form-balas button');
function siapkanBalas() {
  $('balasan').value = $('salah-balas').textContent = '';
  tombolBalas.textContent = 'Kirim balasan';
}
$('balasan').addEventListener('input', () => { tombolBalas.textContent = 'Kirim balasan'; });
$('form-balas').addEventListener('submit', (e) => {
  e.preventDefault();
  kerjakan(tombolBalas, 'salah-balas', async () => {
    await api('balas', { id: suratIni.id, kode: suratIni.kode, pesan: $('balasan').value });
    $('balasan').value = '';
    tombolBalas.textContent = 'Balasan terkirim';
  });
});

// ---------- Layar 4: pengirim membaca balasan ----------
async function muatBalasan(kunci, pindah = true) {
  const data = await api('balasan', { kunci });
  if (location.hash !== '#b-' + kunci) return; // sudah pindah halaman
  pakaiSuasana(data.suasana);
  hurufLain(data.untuk, ...data.balasan.map((b) => b.pesan));
  $('judul-balasan').textContent = data.balasan.length ? `Balasan dari ${data.untuk}` : `${data.untuk} belum balas`;
  $('status-buka').textContent = (data.dibuka_pada ? `Suratmu dibuka ${tulisWaktu(data.dibuka_pada)}.` : 'Suratmu belum dibuka. Tenang, jangan overthinking dulu.')
    + ` Semuanya hilang pada ${tulisWaktu(data.berlaku_sampai)}.`;
  $('daftar-balasan').replaceChildren(...data.balasan.map((b) => {
    const el = document.createElement('article');
    el.className = 'kertas';
    el.textContent = b.pesan;
    const waktu = document.createElement('time');
    waktu.textContent = tulisWaktu(b.dibuat_pada);
    el.append(waktu);
    return el;
  }));
  if (pindah) tampilkan('balasan');
}
$('muat-balasan').addEventListener('click', bukaHalaman);
// Periksa sendiri tiap 20 detik selama halamannya sedang dilihat
setInterval(() => {
  const kunci = location.hash.match(/^#b-(.+)$/)?.[1];
  if (kunci && !document.hidden && !$('layar-balasan').hidden) muatBalasan(kunci, false).catch(() => {});
}, 20000);

// ---------- Sentuhan kecil: latar dan stiker di surat bisa diketuk ----------
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('button, a, input, textarea, label, summary, .kartu, .kertas, .panel, .mulai, #langkah')) percik(e.clientX, e.clientY, document.body.dataset.suasana);
});
$('stiker-baca').addEventListener('click', (e) => {
  const stiker = e.target.closest('.stiker');
  if (!stiker) return;
  percik(e.clientX, e.clientY, document.body.dataset.suasana);
  if (!tenang.matches) stiker.firstChild?.animate({ transform: ['none', 'scale(1.25,.8)', 'translateY(-22%) scale(.9,1.15) rotate(-8deg)', 'scale(1.08,.94) rotate(4deg)', 'none'] }, { duration: 560, easing: 'ease-out' });
});
// Sisa huruf muncul saat hampir penuh, supaya tulisan panjang tidak terpotong diam-diam
function hitungSisa() {
  const sisa = 1000 - $('pesan').value.length;
  $('sisa').textContent = sisa > 150 ? '' : sisa ? `Sisa ${sisa} huruf` : 'Sudah penuh, 1.000 huruf';
}
$('pesan').addEventListener('input', hitungSisa);

// Kotak balasan dan caption memanjang sendiri mengikuti tulisannya, sampai batas tertentu
function sesuaikanKotak(kotak) {
  kotak.style.height = 'auto';
  kotak.style.height = Math.min(kotak.scrollHeight + 4, 280) + 'px';
}
for (const id of ['balasan', 'caption']) $(id).addEventListener('input', () => sesuaikanKotak($(id)));

// ---------- Mulai ----------
document.querySelectorAll('[data-tema]').forEach((img) => { if (img.tagName === 'IMG') img.src = gambarTema(img.dataset.tema); });
muatDraf();
isiForm();
aturLangkah(1);
siapkanGiphy(draf.stiker).then(gambarStikerTulis).catch(console.error);
// Link pendek diterjemahkan ke bentuk yang dipakai halaman ini
const kodePendek = !MODE_DEMO && location.pathname.match(/^\/([A-Za-z0-9]{8})$/)?.[1];
if (kodePendek) history.replaceState(null, '', '/' + (location.hash || '#s-' + kodePendek));
addEventListener('hashchange', bukaHalaman);
// Browser tidak menganggap "pindah" kalau alamat tujuannya sama dengan alamat sekarang,
// misalnya menekan "Tulis surat lain" tepat setelah menyegel. Jadi halamannya dibuka sendiri.
document.addEventListener('click', (e) => {
  const tautan = e.target.closest('a[href^="#"]');
  if (tautan && tautan.hash === location.hash) { e.preventDefault(); bukaHalaman(); }
});
addEventListener('resize', aturTinggi);
document.fonts?.ready.then(aturTinggi);
bukaHalaman();
