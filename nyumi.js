// Karakter Nyumi: amplop kecil yang hidup. Semua digambar dengan kode (SVG).
// Dipakai di dua tempat: karakter besar yang bergerak (amplop.js) dan stiker.
// Kanvas gambarnya 400 x 330. Badan amplop ada di x 70-330, y 70-252.

const GARIS = {
  belakang: 'M92 74C150 66 250 66 308 74 324 76 332 86 332 100 337 140 337 190 331 228 329 244 320 251 305 252 240 258 160 258 95 252 80 251 71 244 69 228 63 190 63 140 68 100 68 86 76 76 92 74Z',
  saku: 'M69 94C110 128 155 162 186 178Q200 185 214 178C245 162 290 128 331 94 337 140 337 190 331 228 329 244 320 251 305 252 240 258 160 258 95 252 80 251 71 244 69 228 63 190 63 140 69 94Z',
  tutup: 'M72 90C75 79 86 74 98 73 160 66 240 66 302 73 314 74 325 79 328 90 302 128 250 168 215 189Q200 198 185 189C150 168 98 128 72 90Z',
  surat: 'M100 88Q200 82 300 88 306 160 301 240 200 246 99 240 94 160 100 88Z',
  lenganKiri: 'M76 184C52 188 40 204 36 224',
  lenganKanan: 'M324 184C350 178 362 160 366 138',
  kaki: 'M162 250Q160 268 160 284M238 250Q240 268 240 284',
};

const hati = (x, y, s, w) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${w}" d="M0 9C-16-2-9-13 0-6 9-13 16-2 0 9Z"/>`;
const HATI = (x, y, s, w = '#ff3b5c') => hati(x, y, s, w);
const BINTANG = (x, y, s, w = '#ffc21a') => `<path transform="translate(${x} ${y}) scale(${s})" fill="${w}" stroke="${w}" stroke-width="3" stroke-linejoin="round" d="M0-10 3-3 10-3 4 2 6 10 0 5-6 10-4 2-10-3-3-3Z"/>`;

// "bola" ikut melirik ke arah kursor, "kedip" membuat matanya berkedip
const bola = (x, r) => `<g class="kedip" style="transform-origin:${x}px 212px"><circle cx="${x}" cy="212" r="${r}"/><g class="bola" fill="#fff"><circle cx="${x - 3}" cy="${208}" r="${r * 0.36}"/><circle cx="${x + 3.5}" cy="216" r="${r * 0.18}"/></g></g>`;
const garisWajah = (d) => `<path d="${d}" fill="none" stroke="#2f1d33" stroke-width="5.5" stroke-linecap="round"/>`;
const MATA = {
  biasa: bola(158, 10) + bola(242, 10),
  senang: garisWajah('M145 216q13-17 26 0M229 216q13-17 26 0'),
  cinta: hati(158, 212, 1.7, '#d4003c') + hati(242, 212, 1.7, '#d4003c'),
  iseng: bola(158, 10.5) + garisWajah('M229 215q13-15 26 0'),
  sedih: bola(158, 11.5) + bola(242, 11.5) + garisWajah('M142 197q9-9 21-10M258 197q-9-9-21-10'),
  tekad: bola(158, 10) + bola(242, 10) + garisWajah('M143 192q12 2 24 9M257 192q-12 2-24 9'),
};
const MULUT = {
  senyum: garisWajah('M187 224q13 13 26 0'),
  lebar: '<path d="M182 221q18 5 36 0 1 25-18 25t-18-25Z"/><path d="M189 238q11-9 22 0-3 8-11 8t-11-8Z" fill="#ff7d92"/>',
  murung: garisWajah('M188 236q12-13 24 0'),
};
const gambarWajahSvg = (mata, mulut, pipi) => `<g fill="${pipi}" opacity=".75"><ellipse cx="128" cy="230" rx="14" ry="8.5"/><ellipse cx="272" cy="230" rx="14" ry="8.5"/></g><g fill="#2f1d33">${MATA[mata]}${MULUT[mulut]}</g>`;

// Warna karakter di tiap tema: badan terang, badan gelap, tutup, garis tepi, sepatu, pipi
const WARNA = {
  harapan: ['#d9d0ff', '#b3a2fa', '#8f7bf2', '#3b2a8c', '#ffd84d', '#ff9ecb'],
  suka: ['#ffe3e6', '#ffb9c5', '#ff7f97', '#9c1140', '#d4003c', '#ff6f8f'],
  maaf: ['#eef5ff', '#bcd5fb', '#7aa7f3', '#1c3f8f', '#1f4fc4', '#8fb3f7'],
  terimakasih: ['#fff6d6', '#ffdf94', '#ff9b52', '#7a3a08', '#c2410c', '#ffa76b'],
  random: ['#e2fff6', '#a5ecd9', '#35c4a8', '#0b4f47', '#ff6b4a', '#ff9f87'],
};

const STIKER_NYUMI = [
  ['kangen', 'KANGEN!', '#b8a6ff', 'goyang', 'sedih', 'murung', HATI(94, 28, 1) + HATI(106, 14, 0.6), 'kangen rindu'],
  ['cinta', 'SUKA KAMU', '#ff9aa8', 'lompat', 'cinta', 'lebar', HATI(22, 24, 0.9) + HATI(98, 22, 1.1), 'cinta suka sayang'],
  ['maaf', 'MAAF YA', '#9cc3ff', 'goyang', 'sedih', 'murung', '<path d="M90 66q7 10 0 14-7-4 0-14Z" fill="#3b8cff"/>', 'maaf sedih'],
  ['makasih', 'MAKASIH!', '#ffd25e', 'lompat', 'senang', 'senyum', BINTANG(22, 26, 1, '#ff8a3d') + BINTANG(100, 24, 0.8, '#ff8a3d'), 'terimakasih makasih'],
  ['semangat', 'SEMANGAT!', '#ff9d5c', 'getar', 'tekad', 'lebar', '<path d="M60 4q14 12 8 22-3 6-8 6t-8-6q-4-8 3-12 1 4 3 4 5-5 2-14Z" fill="#ff4b1f"/>', 'semangat api'],
  ['newme', 'NEW ME', '#7fe0c3', 'lompat', 'senang', 'lebar', BINTANG(60, 18, 1.3) + BINTANG(28, 26, 0.6) + BINTANG(92, 26, 0.6), 'tahunbaru semangat new me berubah'],
  ['tahunbaru', 'HALO 2027', '#a79bff', 'lompat', 'senang', 'lebar', '<path d="M44 36 60 4 76 36Z" fill="#ff4f8b"/><path d="M51 22l14-8M47 32l22-12" stroke="#ffe066" stroke-width="4"/><circle cx="60" cy="5" r="5" fill="#ffe066"/>', 'tahunbaru pesta'],
  ['ultah', 'HBD!', '#ffb3d9', 'lompat', 'senang', 'lebar', '<path d="M38 34v-12q0-4 4-4h36q4 0 4 4v12Z" fill="#fff"/><path d="M38 24q6 7 11 0t11 0 11 0 11 0v-2q0-4-4-4H42q-4 0-4 4Z" fill="#ff5c8a"/><path d="M60 18V8" stroke="#3b8cff" stroke-width="4"/><circle cx="60" cy="5" r="3.5" fill="#ffb300"/>', 'ultah kue'],
  ['bangga', 'KEREN!', '#ffe066', 'getar', 'senang', 'lebar', '<path d="M42 34 40 12l11 9 9-13 9 13 11-9-2 22Z" fill="#ffb300"/>', 'bangga keren juara'],
  ['malu', 'HEHE...', '#ffc2cc', 'goyang', 'senang', 'senyum', '<path d="M90 22l6-9M100 30l10-4M96 40h10" stroke="#ff5c8a" stroke-width="4" stroke-linecap="round"/>', 'malu lucu'],
  ['ngakak', 'WKWKWK', '#c8f06a', 'getar', 'senang', 'lebar', '<path d="M27 62q-9 7-3 12 7 1 3-12ZM93 62q9 7 3 12-7 1-3-12Z" fill="#3b8cff"/>', 'lucu ketawa'],
  ['gabut', 'GABUT NIH', '#8fe3cf', 'goyang', 'iseng', 'senyum', '<path d="M88 26h9l-9 10h9M101 12h7l-7 8h7" fill="none" stroke="#ff6b4a" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>', 'random gabut bosan'],
  ['spill', 'SPILL DONG', '#ffb08f', 'getar', 'biasa', 'lebar', '<path d="M54 14Q54 4 62 4 71 5 70 13 69 18 62 20V25" fill="none" stroke="#0f7c6b" stroke-width="4.6" stroke-linecap="round"/><circle cx="62" cy="32" r="2.8" fill="#0f7c6b"/>', 'random spill gosip curhat'],
  ['gas', 'GASKEUN!', '#c9f07a', 'lompat', 'iseng', 'lebar', '<path d="M66 4 50 22h11l-5 14 18-20H63Z" fill="#ffb300"/>', 'random semangat main gas'],
  ['peluk', 'SINI PELUK', '#ffcf9e', 'goyang', 'senang', 'senyum', HATI(60, 24, 1.1), 'sedih peluk kangen'],
].map(([id, tulisan, warna, gerak, mata, mulut, hiasan, kata]) => ({ jenis: 'nyumi', id, tulisan, warna, gerak, mata, mulut, hiasan, kata: kata.split(' ') }));

const GERAK = {
  lompat: '0%,100%{transform:translateY(0) scale(1.04,.96)}45%{transform:translateY(-7px) scale(.97,1.04)}',
  goyang: '0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}',
  getar: '0%,100%{transform:rotate(-3deg)}25%{transform:translateY(-3px) rotate(3deg)}50%{transform:rotate(-3deg)}75%{transform:translateY(-3px) rotate(3deg)}',
};

// Satu badan utuh dalam satu gambar diam, untuk stiker dan ikon tema
function badanUtuh([terang, gelap, tutup, garis, sepatu, pipi], mata, mulut, tepiPutih) {
  const anggota = `<path d="${GARIS.lenganKiri}"/><path d="${GARIS.lenganKanan}"/><path d="${GARIS.kaki}"/>`;
  const sepatuSvg = '<ellipse cx="152" cy="290" rx="19" ry="10"/><ellipse cx="248" cy="290" rx="19" ry="10"/>';
  return `<defs><linearGradient id="b" x2="0" y2="1"><stop stop-color="${terang}"/><stop offset="1" stop-color="${gelap}"/></linearGradient></defs>
${tepiPutih ? `<g fill="#fff" stroke="#fff" stroke-width="42" stroke-linejoin="round" stroke-linecap="round"><path d="${GARIS.belakang}"/><g fill="none">${anggota}</g>${sepatuSvg}</g>` : ''}
<g fill="none" stroke-linecap="round"><g stroke="${garis}" stroke-width="17">${anggota}</g><g stroke="${terang}" stroke-width="7">${anggota}</g></g>
<g stroke="${garis}" stroke-width="6.5" stroke-linejoin="round"><g fill="${sepatu}">${sepatuSvg}</g><path fill="url(#b)" d="${GARIS.belakang}"/>
<path fill="${tutup}" d="${GARIS.tutup}" transform="translate(0 7) scale(1 .9)"/></g>
<path d="M104 84Q200 76 292 84" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".45"/>
<g transform="translate(0 -4)">${gambarWajahSvg(mata, mulut, pipi)}</g>`;
}
function gambarNyumi(id) {
  const s = STIKER_NYUMI.find((n) => n.id === id);
  if (!s) return null;
  if (s.gambar) return gambarLucu(s); // hewan, makanan, dan benda di lucu.js
  const campur = [`${s.warna}`, s.warna, 'rgba(255,255,255,.5)', '#3a2140', '#3a2140', '#ff6f8f'];
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -4 124 128">
<style>g.g{transform-origin:60px 96px;animation:g ${s.gerak === 'getar' ? 0.7 : 1.5}s ease-in-out infinite}@keyframes g{${GERAK[s.gerak]}}@media(prefers-reduced-motion:reduce){g.g{animation:none}}</style>
<g class="g"><g stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${s.hiasan}</g><g transform="translate(4.6 16.6) scale(.277)">${badanUtuh(campur, s.mata, s.mulut, true)}</g>${s.hiasan}</g>
<text x="60" y="117" text-anchor="middle" font-family="Arial Rounded MT Bold,Arial Black,Arial,sans-serif" font-weight="900" font-size="${s.tulisan.length > 8 ? 16 : 19}" fill="#3a2140" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${s.tulisan}</text></svg>`);
}
const WAJAH_TEMA = { harapan: ['senang', 'lebar'], suka: ['cinta', 'senyum'], maaf: ['sedih', 'murung'], terimakasih: ['senang', 'senyum'], random: ['iseng', 'lebar'] };
const gambarTema = (tema) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="14 50 372 262">${badanUtuh(WARNA[tema], ...WAJAH_TEMA[tema], false)}</svg>`);

// Logo Nyumi, digambar per huruf supaya tiap huruf bisa bergerak. Titik huruf "i" mengikuti tema.
const HURUF = [
  ['M17 95Q14 52 18 17 42 50 63 93 67 52 63 15', 40],
  ['M91 41Q90 75 108 77 127 76 129 41 131 96 115 117 102 131 87 120', 110],
  ['M156 42Q152 88 173 90 194 90 196 44 195 70 200 92', 176],
  ['M225 94Q222 66 225 44 229 40 243 41 257 44 256 94 254 66 258 48 266 38 278 42 291 48 288 94', 256],
  ['M318 47Q316 70 319 94', 318],
];
const TITIK = { harapan: BINTANG(318, 17, 1.35, 'currentColor'), suka: hati(318, 17, 1.3, 'currentColor'), maaf: '<path transform="translate(318 17) scale(1.2)" fill="currentColor" d="M0-13Q13 3 0 11-13 3 0-13Z"/>', terimakasih: '<g transform="translate(318 17)" fill="currentColor">' + [0, 72, 144, 216, 288].map((p) => `<circle cy="-8" r="6.5" transform="rotate(${p})"/>`).join('') + '<circle r="6"/></g>', random: '<path transform="translate(318 17) scale(1.15)" fill="currentColor" d="M4-14-10 3H-1L-5 14 10-4H1Z"/>' };
function gambarLogo(tema) {
  document.querySelectorAll('.logo').forEach((el) => {
    el.innerHTML = `<svg viewBox="-4 -8 346 148" role="img" aria-label="Nyumi">${HURUF.map(([d, x], i) => `<g class="huruf" style="transform-origin:${x}px 92px"><g class="tepi"><path d="${d}"/>${i === 4 ? TITIK[tema] : ''}</g><path class="inti" d="${d}"/>${i === 4 ? `<g class="titik">${TITIK[tema]}</g>` : ''}</g>`).join('')}</svg>`;
  });
}
