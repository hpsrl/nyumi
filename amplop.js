// Karakter amplop Nyumi dan animasi membukanya. Membuka surat ada dua babak:
//   1. mainkanAmplop() = penerima melakukan sesuatu dulu, beda di tiap tema
//      harapan      menarik segel bintang seperti ketapel, lalu dilepas ke langit
//      suka         mengetuk segel hati tiga kali sampai meledak
//      maaf         mengusap air mata Nyumi sampai hujannya reda
//      terimakasih  mengetuk empat kali, tiap ketukan satu bunga mekar
//      random       menangkap Nyumi yang kabur dua kali
//   2. animasiBuka() = tutupnya terbuka dan suratnya keluar
// Semuanya bisa dilakukan dengan ketukan biasa atau tombol Enter.

const WAJAH = {
  harapan: ['biasa', 'senyum'], suka: ['biasa', 'senyum'], maaf: ['sedih', 'murung'], terimakasih: ['senang', 'senyum'], random: ['iseng', 'senyum'], 'random-buka': ['senang', 'lebar'],
  'harapan-siap': ['tekad', 'senyum'], 'suka-siap': ['senang', 'lebar'], 'terimakasih-siap': ['senang', 'lebar'], 'random-siap': ['iseng', 'lebar'],
  'harapan-buka': ['senang', 'lebar'], 'suka-buka': ['cinta', 'lebar'], 'maaf-buka': ['biasa', 'senyum'], 'terimakasih-buka': ['senang', 'lebar'],
};
const CAP = {
  harapan: '<path d="M0-15 4.5-5 15-4 7 3 9 14 0 8-9 14-7 3-15-4-4.5-5Z" stroke-width="3" stroke-linejoin="round"/>',
  suka: '<path d="M0 13C-23-3-13-18 0-8 13-18 23-3 0 13Z"/>',
  maaf: '<path d="M0-15Q14 4 0 12-14 4 0-15Z"/>',
  terimakasih: [0, 72, 144, 216, 288].map((p) => `<circle cy="-9" r="6.4" transform="rotate(${p})"/>`).join('') + '<circle r="4" class="tengah"/>',
  random: '<path d="M-8-7Q-7-16 1-16 10-15 9-7 8-1 1 1V5" fill="none" stroke-width="6" stroke-linecap="round"/><circle cx="1" cy="14" r="3.8"/>',
};
// Lelehan lilin: lingkaran yang tepinya sengaja tidak rata
const LILIN = 'M2-31C14-33 20-25 26-18 34-12 31-2 32 6 33 18 23 22 16 28 8 35-3 31-12 30-24 30-28 20-31 11-36 1-30-8-26-17-21-28-10-29 2-31Z';
const HIASAN_DALAM = { harapan: BINTANG(0, 0, 0.8, '#ffd84d'), suka: hati(0, 0, 0.9, '#ff7f97'), maaf: '<circle r="6" fill="#7aa7f3"/>', terimakasih: '<circle r="7" fill="#ff9b52"/><circle r="3" fill="#fff6d6"/>', random: '<path d="M-9 0q4.5-9 9 0t9 0" fill="none" stroke="#ff6b4a" stroke-width="4" stroke-linecap="round"/>' };

const lapis = (kelas, isi) => `<svg class="${kelas}" viewBox="0 0 400 330">${isi}</svg>`;

// Mengisi sebuah wadah dengan lapisan-lapisan amplop, dari belakang ke depan
let nomorAmplop = 0;
function buatAmplop(wadah, tema) {
  const [terang, gelap, tutup, garis, sepatu] = WARNA[tema];
  const n = 'a' + ++nomorAmplop; // id gradasi harus unik di satu halaman
  const tepi = `stroke="${garis}" stroke-width="6" stroke-linejoin="round"`;
  const anggota = (d) => `<path d="${d}" fill="none" stroke="${garis}" stroke-width="17" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${terang}" stroke-width="7" stroke-linecap="round"/>`;
  const segel = `<svg viewBox="-40 -40 80 80"><path d="${LILIN}" fill="${sepatu}" stroke="${garis}" stroke-width="5"/><circle r="21" fill="none" stroke="${garis}" stroke-width="2.5" opacity=".3"/><path d="M-20-12Q-14-22-3-23" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".65"/><g fill="${tema === 'harapan' ? garis : '#fff'}" stroke="${tema === 'harapan' ? garis : '#fff'}" stroke-width="0" style="--t:${sepatu}">${CAP[tema]}</g></svg>`;
  const taburan = [[120, 100], [165, 92], [235, 92], [280, 100], [145, 126], [200, 116], [255, 126], [175, 150], [225, 150]].map(([x, y]) => `<g transform="translate(${x} ${y})">${HIASAN_DALAM[tema]}</g>`).join('');
  wadah.classList.add('amplop');
  wadah.innerHTML = `<span class="bayangan"></span><span class="tubuh">
    ${lapis('kaki', anggota(GARIS.kaki) + `<g fill="${sepatu}" ${tepi}><ellipse cx="152" cy="290" rx="20" ry="10.5"/><ellipse cx="248" cy="290" rx="20" ry="10.5"/></g>`)}
    ${lapis('lengan kiri', anggota(GARIS.lenganKiri))}${lapis('lengan kanan', anggota(GARIS.lenganKanan))}
    ${lapis('punggung', `<path d="${GARIS.belakang}" fill="${gelap}" ${tepi}/>`)}
    ${lapis('isi', `<path d="${GARIS.surat}" fill="#fffdf8" ${tepi}/><g fill="none" stroke="${tutup}" stroke-width="5" stroke-linecap="round" opacity=".45"><path d="M124 118h92M124 140h150M124 162h138M124 184h150"/></g><g transform="translate(268 114) scale(1.2)">${HIASAN_DALAM[tema]}</g>`)}
    ${lapis('badan', `<defs><linearGradient id="${n}" x2="0" y2="1"><stop stop-color="${terang}"/><stop offset=".55" stop-color="${terang}"/><stop offset="1" stop-color="${gelap}"/></linearGradient></defs><path d="${GARIS.saku}" fill="url(#${n})" ${tepi}/><path d="M84 243Q118 206 164 177M316 243Q282 206 236 177" fill="none" stroke="${garis}" stroke-width="3.5" stroke-linecap="round" opacity=".18"/><g class="muka"></g>`)}
    ${lapis('tutup', `<g class="luar"><path d="${GARIS.tutup}" fill="${tutup}" ${tepi}/><path d="M92 86Q200 74 306 86" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/></g><g class="dalam"><path d="${GARIS.tutup}" fill="${terang}" ${tepi}/>${taburan}</g>`)}
    <span class="segel"><i>${segel}</i><i>${segel}</i></span></span>`;
  pasangWajah(wadah, tema);
}
function pasangWajah(wadah, nama) {
  wadah.querySelector('.muka').innerHTML = gambarWajahSvg(...WAJAH[nama], WARNA[nama.split('-')[0]][5]);
}

// Mata semua amplop melirik ke arah kursor atau jari
addEventListener('pointermove', (e) => {
  document.documentElement.style.setProperty('--lirik-x', ((e.clientX / innerWidth - 0.5) * 9).toFixed(2) + 'px');
  document.documentElement.style.setProperty('--lirik-y', ((e.clientY / innerHeight - 0.5) * 7).toFixed(2) + 'px');
}, { passive: true });

// ---------- Partikel: hati, bintang, tetes hujan, dan kelopak di satu kanvas ----------
const kanvas = document.getElementById('efek');
const kuas = kanvas.getContext('2d');
const BENTUK = {
  pita: new Path2D('M-3-8H3V8H-3Z'),
  titik: new Path2D('M-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0'),
  hati: new Path2D('M0 9C-16-2-9-13 0-6 9-13 16-2 0 9Z'),
  tetes: new Path2D('M0-9Q6 2 0 6-6 2 0-9Z'),
  kelopak: new Path2D('M0-9Q9-3 5 6 0 10-5 6-9-3 0-9Z'),
  bintang: new Path2D('M0-9 2.5-2.5 9 0 2.5 2.5 0 9-2.5 2.5-9 0-2.5-2.5Z'),
};
let partikel = [];
let berjalan = false;
const acakAntara = (a, b) => a + Math.random() * (b - a);
const pilih = (daftar) => daftar[Math.floor(Math.random() * daftar.length)];

function tambahPartikel(p) {
  partikel.push({ x: 0, y: 0, vx: 0, vy: 0, berat: 0, gesek: 1, ukuran: 1, putar: 0, vputar: 0, goyang: 0, umur: 0, lama: 1.5, ...p });
  if (!berjalan) {
    berjalan = true;
    const rapat = Math.min(devicePixelRatio || 1, 2);
    kanvas.width = innerWidth * rapat;
    kanvas.height = innerHeight * rapat;
    let lalu = performance.now();
    const langkah = (kini) => {
      const dt = Math.min(0.04, (kini - lalu) / 1000);
      lalu = kini;
      kuas.setTransform(1, 0, 0, 1, 0, 0);
      kuas.clearRect(0, 0, kanvas.width, kanvas.height);
      partikel = partikel.filter((q) => (q.umur += dt) < q.lama);
      for (const q of partikel) {
        if (q.umur < 0) continue; // belum waktunya muncul
        q.vy += q.berat * dt;
        q.vx *= q.gesek ** (dt * 60);
        q.vy *= q.gesek ** (dt * 60);
        q.x += (q.vx + Math.sin(q.umur * 3 + q.putar) * q.goyang) * dt;
        q.y += q.vy * dt;
        q.putar += q.vputar * dt;
        const s = q.ukuran * rapat;
        kuas.setTransform(Math.cos(q.putar) * s, Math.sin(q.putar) * s, -Math.sin(q.putar) * s, Math.cos(q.putar) * s, q.x * rapat, q.y * rapat);
        kuas.globalAlpha = Math.min(1, (1 - q.umur / q.lama) * 2.5);
        kuas.fillStyle = q.warna;
        kuas.fill(BENTUK[q.bentuk]);
      }
      if (partikel.length) requestAnimationFrame(langkah);
      else { berjalan = false; kuas.setTransform(1, 0, 0, 1, 0, 0); kuas.clearRect(0, 0, kanvas.width, kanvas.height); }
    };
    requestAnimationFrame(langkah);
  }
}
const EFEK = {
  kembangApi(x, y, warna, tunda = 0) {
    for (let i = 0; i < 46; i++) {
      const arah = (i / 46) * Math.PI * 2, laju = i % 2 ? 330 : 200;
      tambahPartikel({ bentuk: i % 3 ? 'titik' : 'bintang', warna: i % 4 ? warna : '#fff', x, y, vx: Math.cos(arah) * laju, vy: Math.sin(arah) * laju, berat: 120, gesek: 0.955, ukuran: acakAntara(0.7, 1.3), umur: -tunda, lama: acakAntara(1.1, 1.7) });
    }
  },
  hati(x, y, banyak = 38) {
    for (let i = 0; i < banyak; i++) tambahPartikel({ bentuk: 'hati', warna: pilih(['#c4002f', '#ff2e57', '#fff', '#ff6b86']), x: x + acakAntara(-110, 110), y: y + acakAntara(-20, 40), vy: acakAntara(-330, -140), goyang: 60, ukuran: acakAntara(0.7, 2.1), vputar: acakAntara(-0.4, 0.4), umur: -acakAntara(0, banyak / 30), lama: acakAntara(2.2, 3.4) });
  },
  hujan(lama) {
    for (let i = 0; i < lama * 34; i++) tambahPartikel({ bentuk: 'tetes', warna: '#ffffffcc', x: Math.random() * innerWidth, y: -20, vy: acakAntara(620, 820), ukuran: acakAntara(0.6, 1.1), umur: -Math.random() * lama, lama: 1.5 });
  },
  kilau(x, y) {
    for (let i = 0; i < 26; i++) tambahPartikel({ bentuk: 'bintang', warna: pilih(['#fff', '#ffe58a', '#1746b8']), x: x + acakAntara(-190, 190), y: y + acakAntara(-190, 90), vy: -18, vputar: 1, ukuran: acakAntara(0.6, 1.6), umur: -acakAntara(0, 1.2), lama: 1.4 });
  },
  konfeti(x, y) {
    for (let i = 0; i < 110; i++) {
      const arah = acakAntara(-Math.PI, 0), laju = acakAntara(260, 780);
      tambahPartikel({ bentuk: pilih(['bintang', 'hati', 'kelopak', 'titik', 'pita', 'pita']), warna: pilih(['#ff6b4a', '#ffd23f', '#8f7bf2', '#ff7fb0', '#0f7c6b', '#fff']), x, y, vx: Math.cos(arah) * laju, vy: Math.sin(arah) * laju, berat: 620, gesek: 0.985, vputar: acakAntara(-9, 9), ukuran: acakAntara(0.8, 1.6), umur: -acakAntara(0, 0.25), lama: acakAntara(1.8, 3) });
    }
  },
  bunga() {
    for (let i = 0; i < 80; i++) tambahPartikel({ bentuk: 'kelopak', warna: pilih(['#ff6f91', '#fff', '#a33b00', '#ff9671', '#ffe9a8']), x: Math.random() * innerWidth, y: -20, vy: acakAntara(130, 260), goyang: 90, vputar: acakAntara(-3, 3), ukuran: acakAntara(0.8, 1.6), umur: -acakAntara(0, 1.8), lama: acakAntara(3, 4.5) });
  },
};

// ---------- Gerakan ----------
const tenang = matchMedia('(prefers-reduced-motion: reduce)');
let gerakan = [];
function gerak(el, bingkai, lama, lain = {}) {
  const a = el.animate(bingkai, { duration: lama, fill: 'forwards', easing: 'ease-in-out', ...lain });
  gerakan.push(a);
  return a.finished.catch(() => {}); // dibatalkan karena pindah halaman
}
const jeda_ms = (ms) => new Promise((r) => setTimeout(r, ms));
function hentikanAnimasi() {
  gerakan.forEach((a) => a.cancel());
  gerakan = [];
  partikel = [];
}
const PANTUL = 'cubic-bezier(.3,1.6,.5,1)';

const getarkan = (pola) => { try { navigator.vibrate?.(pola); } catch {} }; // getaran kecil di HP Android

const AJAKAN_BUKA = {
  harapan: 'Tarik bintangnya ke bawah, terus lepas!', suka: 'Ketuk hatinya tiga kali', maaf: 'Usap air matanya, ya',
  terimakasih: 'Ketuk aku, biar bunganya mekar', random: 'Coba tangkap aku!',
};
// Babak 1. "bicara" mengubah gelembung ucapan. "sinyal" membatalkan kalau halamannya ditinggal.
function mainkanAmplop(wadah, tema, bicara, sinyal) {
  const cari = (s) => wadah.querySelector(s);
  const segel = cari('.segel');
  const dengar = (jenis, fungsi) => wadah.addEventListener(jenis, fungsi, { signal: sinyal });
  const pusat = () => { const k = wadah.getBoundingClientRect(); return [k.left + k.width / 2, k.top + k.height / 2, k]; };
  if (tenang.matches) { // tanpa animasi: satu ketukan cukup
    bicara('Ketuk aku!');
    return new Promise((selesai) => dengar('click', selesai));
  }
  bicara(AJAKAN_BUKA[tema]);
  wadah.classList.add('main', 'main-' + tema);
  return new Promise((selesai) => {
    let beres = false, hitung = 0;
    const tamat = async (akhir) => {
      if (beres) return;
      beres = true;
      wadah.classList.remove('main', 'main-' + tema);
      await akhir();
      if (!sinyal.aborted) selesai();
    };

    if (tema === 'harapan') {
      let mulai = null, tarik = 0;
      const lepas = (kuat) => tamat(async () => {
        getarkan(40);
        bicara('Wuuush!');
        const [x, , k] = pusat();
        pasangWajah(wadah, 'harapan-buka');
        segel.style.transform = '';
        cari('.tubuh').style.transform = '';
        gerak(cari('.tubuh'), { transform: ['scale(1.1,.84)', 'translateY(-8%) scale(.94,1.08)', 'none'] }, 480, { fill: 'none' });
        const luncur = gerak(segel, [{ transform: `translateY(${kuat}px) scale(1.15)` }, { transform: `translateY(${-k.bottom - 60}px) rotate(720deg) scale(.5)` }], 620, { easing: 'cubic-bezier(.5,0,.9,.6)' });
        for (let i = 0; i < 26; i++) tambahPartikel({ bentuk: 'bintang', warna: pilih(['#ffd84d', '#fff']), x: x + acakAntara(-8, 8), y: k.top + k.height * 0.5 - i * 14, vy: acakAntara(30, 120), vx: acakAntara(-30, 30), umur: -i * 0.02, ukuran: acakAntara(0.5, 1.2), lama: 0.9 });
        await luncur;
        [[0.5, 0.14, '#ffe066'], [0.2, 0.24, '#ff5c8a'], [0.8, 0.2, '#7fe0c3'], [0.35, 0.1, '#a79bff'], [0.68, 0.34, '#ff9d5c'], [0.5, 0.25, '#ffe066']]
          .forEach(([px, py, w], i) => EFEK.kembangApi(innerWidth * px, innerHeight * py, w, i * 0.3));
      });
      dengar('pointerdown', (e) => { if (beres) return; mulai = e.clientY; tarik = 0; wadah.setPointerCapture(e.pointerId); pasangWajah(wadah, 'harapan-siap'); });
      dengar('pointermove', (e) => {
        if (mulai === null || beres) return;
        tarik = Math.min(95, Math.max(0, e.clientY - mulai));
        segel.style.transform = `translateY(${tarik}px) scale(${1 + tarik / 380})`;
        cari('.tubuh').style.transform = `scale(${1 + tarik / 900},${1 - tarik / 620})`;
        if (tarik > 45) bicara('Lepas!');
      });
      const angkat = (e) => {
        if (mulai === null || beres) return;
        mulai = null;
        if (tarik > 28) return lepas(tarik);
        // Cuma diketuk: tunjukkan caranya dulu. Ketukan kedua langsung meluncur.
        segel.style.transform = cari('.tubuh').style.transform = '';
        if (e.type === 'pointercancel') return;
        if (++hitung > 1) return lepas(30);
        gerak(segel, { transform: ['none', 'translateY(46px) scale(1.12)', 'none'] }, 620, { fill: 'none' });
        bicara('Tarik ke bawah, atau ketuk sekali lagi');
      };
      dengar('pointerup', angkat);
      dengar('pointercancel', angkat);
      dengar('click', (e) => { if (e.detail === 0) lepas(30); }); // dari keyboard
      return;
    }

    if (tema === 'suka') {
      dengar('click', () => {
        if (beres) return;
        const [x, y] = pusat();
        hitung++;
        getarkan([30, 60, 30]);
        if (hitung < 3) {
          gerak(segel, { transform: ['none', `scale(${1.2 + hitung * 0.2})`, 'scale(.94)', `scale(${1 + hitung * 0.12})`] }, 420);
          gerak(cari('.tubuh'), { transform: ['none', 'scale(1.05,.95)', 'none'] }, 320, { fill: 'none' });
          pasangWajah(wadah, 'suka-siap');
          EFEK.hati(x, y, 5 * hitung);
          bicara(hitung === 1 ? 'Deg... lagi!' : 'Deg-degan! Sekali lagi');
          return;
        }
        tamat(async () => {
          const [kiri, kanan] = segel.children;
          bicara('Aaaa, kebuka!');
          await gerak(segel, { transform: ['scale(1.24)', 'scale(1.75)', 'scale(1.5)'] }, 300);
          pasangWajah(wadah, 'suka-buka');
          getarkan(90);
          EFEK.hati(x, y);
          gerak(kiri, { transform: ['none', 'translate(-46px,90px) rotate(-70deg)'], opacity: [1, 0] }, 620, { easing: 'ease-in' });
          await gerak(kanan, { transform: ['none', 'translate(46px,90px) rotate(70deg)'], opacity: [1, 0] }, 620, { easing: 'ease-in' });
        });
      });
      return;
    }

    if (tema === 'maaf') {
      // Lima tetes di badan amplop. Diusap dengan jari atau kursor, atau diketuk satu-satu.
      const tetes = [[36, 60], [64, 60], [27, 45], [73, 46], [50, 71]].map(([kiri, atas], i) => {
        const t = document.createElement('span');
        t.className = 'air';
        t.style.cssText = `left:${kiri}%;top:${atas}%;animation-delay:${-i * 0.35}s`;
        cari('.tubuh').append(t);
        return t;
      });
      EFEK.hujan(3);
      const hujan = setInterval(() => { if (!document.hidden) EFEK.hujan(2); }, 2000);
      sinyal.addEventListener('abort', () => clearInterval(hujan));
      const usap = (t) => {
        if (!t || beres) return;
        tetes.splice(tetes.indexOf(t), 1);
        const k = t.getBoundingClientRect();
        for (let i = 0; i < 5; i++) tambahPartikel({ bentuk: 'titik', warna: '#fff', x: k.left + k.width / 2, y: k.top + k.height / 2, vx: acakAntara(-90, 90), vy: acakAntara(-120, 10), berat: 260, ukuran: acakAntara(0.5, 1), lama: 0.6 });
        gerak(t, { transform: ['none', 'scale(1.7)'], opacity: [1, 0] }, 240).then(() => t.remove());
        getarkan(15);
        if (tetes.length) return bicara(['Makasih, lagi...', 'Dikit lagi', 'Udah mendingan', 'Hehe, iya'][4 - tetes.length]);
        clearInterval(hujan);
        tamat(async () => {
          pasangWajah(wadah, 'maaf-buka');
          bicara('Udah nggak sedih');
          const [x, y] = pusat();
          EFEK.kilau(x, y);
          await gerak(segel, { transform: ['none', 'translateY(70px) scale(.8,1.2)'], opacity: [1, 0] }, 600, { easing: 'ease-in' });
        });
      };
      dengar('pointermove', (e) => {
        const jauh = Math.max(24, wadah.clientWidth * 0.075);
        for (const t of [...tetes]) {
          const k = t.getBoundingClientRect();
          if (Math.hypot(k.left + k.width / 2 - e.clientX, k.top + k.height / 2 - e.clientY) < jauh) usap(t);
        }
      });
      dengar('click', () => usap(tetes[0]));
      return;
    }

    if (tema === 'terimakasih') {
      const tempat = [[4, 86, 1], [96, 84, 1.05], [17, 97, 0.8], [84, 98, 0.85]], warna = ['#ff6f91', '#ffd23f', '#ff8a3d', '#fff'];
      dengar('click', () => {
        if (beres) return;
        const [kiri, atas, besar] = tempat[hitung];
        const b = document.createElement('span');
        b.className = 'mekar';
        b.style.cssText = `left:${kiri}%;top:${atas}%;--b:${besar}`;
        b.innerHTML = `<svg viewBox="-30 -78 60 84"><path d="M0 4Q-6-20 0-44" fill="none" stroke="#3f7d2c" stroke-width="6" stroke-linecap="round"/><path d="M-1-12Q-22-14-24-30-6-30-1-12Z" fill="#5fa53f"/><g transform="translate(0 -50)" stroke="#7a3a08" stroke-width="2.500">${[0, 60, 120, 180, 240, 300].map((p) => `<ellipse cy="-13" rx="8.500" ry="11" transform="rotate(${p})" fill="${warna[hitung]}"/>`).join('')}<circle r="8.500" fill="${hitung === 1 ? '#c2410c' : '#ffd23f'}"/></g></svg>`;
        wadah.append(b);
        hitung++;
        getarkan(20);
        const k = b.getBoundingClientRect();
        for (let i = 0; i < 9; i++) tambahPartikel({ bentuk: 'kelopak', warna: warna[hitung - 1], x: k.left + k.width / 2, y: k.top + k.height / 3, vx: acakAntara(-130, 130), vy: acakAntara(-230, -60), berat: 280, vputar: acakAntara(-5, 5), ukuran: acakAntara(0.6, 1.1), lama: acakAntara(0.9, 1.5) });
        gerak(cari('.tubuh'), { transform: ['none', 'rotateX(-20deg) translateY(4%)', 'none'] }, 420, { fill: 'none' });
        if (hitung < 4) { pasangWajah(wadah, 'terimakasih-siap'); return bicara(['', 'Wah, satu mekar!', 'Cantik. Lagi, lagi', 'Tinggal satu'][hitung]); }
        tamat(async () => {
          const [, , r] = pusat();
          pasangWajah(wadah, 'terimakasih-buka');
          bicara('Penuh bunga!');
          EFEK.bunga();
          await gerak(segel, [{ transform: 'none' }, { transform: 'translateY(-26px)', offset: 0.2 }, { transform: `translate(${r.width * 0.3}px,${r.height * 0.4}px) rotate(300deg)`, offset: 0.55 }, { transform: `translate(${innerWidth}px,${r.height * 0.45}px) rotate(1300deg)` }], 950, { easing: 'linear' });
        });
      });
      return;
    }

    // random: kabur dua kali, lalu menyerah
    const kabur = () => {
      const kecil = 0.62;
      const sisi = Math.max(20, innerWidth / 2 - wadah.offsetWidth * kecil / 2 - 26), arah = hitung % 2 ? 1 : -1;
      const x = arah * Math.min(sisi, 260), y = hitung % 2 ? -90 : 70;
      return gerak(wadah, { transform: [getComputedStyle(wadah).transform, `translate(${x / 2}px,${y - 90}px) rotate(${arah * 200}deg) scale(${kecil})`, `translate(${x}px,${y}px) rotate(${arah * 360}deg) scale(${kecil})`] }, 460);
    };
    dengar('click', () => {
      if (beres) return;
      hitung++;
      if (hitung < 3) {
        getarkan(20);
        pasangWajah(wadah, 'random-siap');
        kabur();
        return bicara(hitung === 1 ? 'Eits, nggak kena!' : 'Wle, sekali lagi!');
      }
      tamat(async () => {
        bicara('Yah, ketangkep...');
        await gerak(wadah, { transform: [getComputedStyle(wadah).transform, 'scale(1.12,.86)', 'none'] }, 420);
        const [x, y] = pusat();
        const gaya = pilih([
          ['none', 'translateY(10px) scale(1.1,.86)', 'translateY(-90px) rotate(-200deg)', 'translateY(-90px) rotate(-380deg)', 'rotate(-360deg) scale(1.08,.9)', 'rotate(-360deg)'], // salto
          ['none', 'scale(1.3,.6)', 'scale(.62,1.42)', 'scale(1.22,.72)', 'scale(.86,1.16)', 'none'], // karet
          ['none', 'translateX(-60px) rotate(-14deg)', 'translateX(60px) rotate(14deg)', 'translateX(-40px) rotate(-10deg)', 'translateX(30px) rotate(8deg)', 'none'], // joget
        ]);
        await gerak(wadah, { transform: gaya }, 900);
        pasangWajah(wadah, 'random-buka');
        // segelnya memantul seperti gabus, lalu meletus
        await gerak(segel, [{ transform: 'none' }, { transform: 'scale(1.35)', offset: 0.35 }, { transform: 'scale(.7)', offset: 0.6 }, { transform: 'scale(1.9)', opacity: 0 }], 480);
        getarkan(80);
        EFEK.konfeti(x, y);
      });
    });
  });
}

// Babak 2: tutup terbuka, surat keluar
async function animasiBuka(wadah, tema) {
  if (tenang.matches) return;
  const cari = (s) => wadah.querySelector(s);
  const tutup = cari('.tutup'), isi = cari('.isi');
  wadah.classList.add('sibuk');
  const bukaTutup = async (lama) => {
    await gerak(tutup, { transform: ['rotateX(0)', 'rotateX(90deg)'] }, lama / 2, { easing: 'ease-in' });
    tutup.classList.add('terbalik'); // terlihat bagian dalamnya, dan pindah ke belakang surat
    await gerak(tutup, { transform: ['rotateX(90deg)', 'rotateX(180deg)'] }, lama / 2, { easing: PANTUL });
  };
  // kedua tangan terangkat
  gerak(cari('.lengan.kiri'), { transform: ['none', 'rotate(98deg)', 'rotate(80deg)'] }, 480);
  gerak(cari('.lengan.kanan'), { transform: ['none', 'rotate(-12deg)', 'rotate(6deg)'] }, 480);

  if (tema === 'maaf') { // mengintip dulu, ragu, baru berani membuka
    await gerak(tutup, { transform: ['rotateX(0)', 'rotateX(48deg)', 'rotateX(48deg)', 'rotateX(12deg)'] }, 700);
  } else if (tema === 'random') { // tutupnya bercanda dulu
    await gerak(tutup, { transform: ['rotateX(0)', 'rotateX(80deg)', 'rotateX(0)', 'rotateX(60deg)', 'rotateX(0)'] }, 560);
  }
  await bukaTutup({ harapan: 360, suka: 560, maaf: 700, terimakasih: 500, random: 320 }[tema]);
  const KELUAR = {
    harapan: [['none', 'translateY(-40%)', 'translateY(-33%)'], 600],
    suka: [['none', 'translateY(-17%) rotate(-3deg)', 'translateY(-34%) rotate(2deg)', 'translateY(-33%)'], 950],
    maaf: [['none', 'translateY(-9%)', 'translateY(-9%)', 'translateY(-33%)'], 1100],
    terimakasih: [['none', 'translateY(-37%)', 'translateY(-33%)'], 800],
    random: [['none', 'translateY(-42%) rotate(9deg)', 'translateY(-28%) rotate(-6deg)', 'translateY(-33%)'], 720],
  };
  await gerak(isi, { transform: KELUAR[tema][0] }, KELUAR[tema][1]);
  // Suratnya melayang mendekat ke pembaca, lalu halaman berganti menjadi kertas surat
  gerak(cari('.badan'), { opacity: [1, 0] }, 320, { delay: 120 });
  await gerak(isi, { transform: ['translateY(-33%)', 'translateY(-46%) scale(1.45)'], opacity: [1, 0.2] }, 420, { easing: 'ease-in' });
}

// Dipakai di halaman selesai: segel dicap ke amplop
async function animasiSegel(wadah) {
  if (tenang.matches) return;
  const segel = wadah.querySelector('.segel');
  await gerak(segel, { transform: ['translateY(-60px) scale(2.6) rotate(-25deg)', 'scale(.85)', 'none'], opacity: [0, 1, 1] }, 520, { easing: 'ease-in', fill: 'both' });
  gerak(wadah, { transform: ['scale(1.07,.9)', 'scale(.97,1.05)', 'none'] }, 380);
}

// Amplop geli saat dicolek
function colek(wadah) {
  if (tenang.matches) return;
  gerak(wadah.querySelector('.tubuh'), { transform: ['none', 'scale(1.12,.84)', 'translateY(-9%) scale(.93,1.08) rotate(-3deg)', 'scale(1.05,.95) rotate(2deg)', 'none'] }, 560, { fill: 'none' });
}
const EFEK_TEMA = {
  harapan: (x, y) => { EFEK.kembangApi(x - 90, y - 90, '#ffd84d'); EFEK.kembangApi(x + 100, y - 130, '#ff7fb0', 0.25); },
  suka: (x, y) => EFEK.hati(x, y),
  maaf: (x, y) => EFEK.kilau(x, y),
  terimakasih: () => EFEK.bunga(),
  random: (x, y) => EFEK.konfeti(x, y),
};
// Percikan kecil sesuai tema, dipakai saat latar, maskot, atau stiker diketuk
const PERCIK = {
  harapan: [['bintang'], ['#ffd84d', '#fff', '#ff7fb0']], suka: [['hati'], ['#ff2e57', '#fff', '#c4002f']], maaf: [['tetes', 'titik'], ['#fff', '#cfe0ff', '#1746b8']],
  terimakasih: [['kelopak'], ['#ff6f91', '#fff', '#ff8a3d']], random: [['pita', 'bintang', 'titik'], ['#ff6b4a', '#ffd23f', '#8f7bf2', '#ff7fb0']],
};
function percik(x, y, tema) {
  if (tenang.matches) return;
  const [bentuk, warna] = PERCIK[tema];
  for (let i = 0; i < 12; i++) {
    const arah = (i / 12) * Math.PI * 2 + acakAntara(-0.2, 0.2), laju = acakAntara(90, 210);
    tambahPartikel({ bentuk: pilih(bentuk), warna: pilih(warna), x, y, vx: Math.cos(arah) * laju, vy: Math.sin(arah) * laju - 60, berat: 300, gesek: 0.97, vputar: acakAntara(-5, 5), ukuran: acakAntara(0.6, 1.2), lama: acakAntara(0.6, 1.1) });
  }
}
