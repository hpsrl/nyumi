// Menguji backend dari awal sampai akhir.
// Lokal : npm run tes
// Online: npm run tes -- https://nama-websitemu.vercel.app
const alamat = (process.argv[2] || 'http://localhost:3000').replace(/\/+$/, '');
let gagal = 0;

async function api(nama, data) {
  const r = await fetch(`${alamat}/api/${nama}`, data && {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  });
  return { status: r.status, ...(await r.json().catch(() => ({}))) };
}
function cek(nama, lolos, info) {
  console.log(lolos ? '  OK   ' : '  GAGAL', nama, lolos ? '' : JSON.stringify(info));
  if (!lolos) gagal++;
}

const FOTO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const dasar = { untuk: 'TES', dari: 'Robot', suasana: 'suka', pesan: '\nHalo <b>tes</b> \u{1F48C}\nbaris dua\n\n' };

console.log(`Menguji ${alamat}\n`);
let r = await api('cek');
cek('semua tersambung', r.siap, r);

const a = await api('surat', { ...dasar, lagu: '1682357121', stiker: [{ jenis: 'nyumi', id: 'polosboba', x: 20, y: 999 }] });
cek('surat tersimpan', /^[A-Za-z0-9]{8}$/.test(a.id) && a.kunci?.length === 16, a);
r = await fetch(`${alamat}/${a.id}`);
cek('link pendek membuka website', r.ok && (await r.text()).includes('Nyumi'), { status: r.status });
r = await api('intip', { id: a.id });
cek('amplop tertutup tidak membocorkan isi', r.untuk === 'TES' && r.terkunci === false && !('pesan' in r), r);
r = await api('buka', { id: a.id, kunci: a.kunci });
r = await api('balasan', { kunci: a.kunci });
cek('pengirim melihat suratnya sendiri tidak dihitung dibuka', r.dibuka_pada === null, r);
r = await api('buka', { id: a.id, kunci: 'x'.repeat(16) });
cek('isi surat utuh', r.pesan === dasar.pesan && r.lagu === '1682357121' && r.stiker.every((s) => s.jenis !== 'musik'), r);
cek('posisi stiker dibatasi', r.stiker?.[0]?.y === 100, r);
r = await api('balas', { id: a.id, pesan: 'Terima kasih!' });
cek('balasan terkirim', r.terkirim, r);
cek('surat berlaku 24 jam', Math.abs(new Date(a.berlaku_sampai) - Date.now() - 864e5) < 120000, a);
r = await api('balasan', { kunci: a.kunci });
cek('pembuat tahu surat sudah dibuka', Boolean(r.dibuka_pada), r);
cek('pengirim membaca balasan', r.balasan?.length === 1 && r.balasan[0].pesan === 'Terima kasih!', r);
r = await api('balasan', { kunci: 'x'.repeat(16) });
cek('kunci balasan palsu ditolak', r.status === 404, r);

const b = await api('surat', { ...dasar, kode: 'Kucing' });
r = await api('intip', { id: b.id });
cek('surat berkode ditandai terkunci', r.terkunci === true, r);
r = await api('balasan', { kunci: b.kunci });
cek('melihat amplop saja belum dihitung dibuka', r.dibuka_pada === null, r);
r = await api('buka', { id: b.id });
cek('tanpa kode ditolak', r.status === 401 && !r.pesan, r);
r = await api('buka', { id: b.id, kode: ' kucing' });
cek('kode benar membuka surat', r.pesan === dasar.pesan, r);
r = await api('balas', { id: b.id, kode: 'salah', pesan: 'x' });
cek('balas dengan kode salah ditolak', r.status === 401, r);
for (let i = 0; i < 4; i++) r = await api('buka', { id: b.id, kode: 'salah' });
cek('lima kali salah jadi terkunci', r.status === 429, r);
r = await api('buka', { id: b.id, kode: 'kucing' });
cek('saat terkunci, kode benar pun ditolak', r.status === 429, r);

for (const suasana of ['harapan', 'suka', 'maaf', 'terimakasih', 'random']) {
  r = await api('surat', { ...dasar, suasana });
  cek(`tema ${suasana} diterima`, r.status === 200, r);
}
r = await api('surat', { ...dasar, suasana: 'ngawur' });
cek('tema tak dikenal ditolak', r.status === 400, r);
r = await api('surat', { ...dasar, pesan: 'Halo \ud83d dunia' });
cek('karakter rusak tidak membuat server error', r.status === 200, r);
r = await api('lagu?q=hindia');
cek('pencarian lagu jalan', r.status === 200 && r.results.length > 0, r);
r = await api('lagu?id=1481804596');
cek('data satu lagu, ada cuplikannya', r.status === 200 && Boolean(r.results?.[0]?.previewUrl), r);
r = await api('lagu?q=a');
cek('pencarian satu huruf ditolak', r.status === 400, r.status);
for (const lagu of ['https://jahat.com', 12345, '12a45', { a: 1 }]) {
  r = await api('surat', { ...dasar, lagu });
  cek('lagu ngawur ditolak', r.status === 400, r);
}
r = await api('surat', { ...dasar, stiker: [{ jenis: 'musik', id: '12345' }] });
cek('lagu tidak bisa diselipkan lewat stiker', r.status === 400, r);
r = await api('surat', { ...dasar, pesan: '  ' });
cek('pesan kosong ditolak', r.status === 400, r);
r = await api('surat', { ...dasar, pesan: 'a'.repeat(1001) });
cek('pesan terlalu panjang ditolak', r.status === 400, r);
r = await api('surat', { ...dasar, stiker: [{ jenis: 'gambar', id: 'g1' }], gambar: { g1: 'data:image/png;base64,PHNjcmlwdD4=' } });
cek('file bukan gambar ditolak', r.status === 400, r);
r = await api('surat', { ...dasar, stiker: [{ jenis: 'giphy', id: '../jahat' }] });
cek('stiker aneh ditolak', r.status === 400, r);
const c = await api('surat', { ...dasar, stiker: [{ jenis: 'gambar', id: 'g1', bingkai: true }], gambar: { g1: FOTO } });
r = await api('buka', { id: c.id });
const milik = r.gambar?.[r.stiker?.[0]?.id];
cek('gambar sendiri jadi stiker', r.stiker?.[0]?.bingkai === true && Boolean(milik) && (await fetch(milik)).ok, r);
const empat = ['a', 'b', 'c', 'd'];
r = await api('surat', { ...dasar, stiker: empat.map((id) => ({ jenis: 'gambar', id, bingkai: true })), gambar: Object.fromEntries(empat.map((id) => [id, FOTO])) });
cek('foto keempat ditolak', r.status === 400, r);
r = await api('surat', { ...dasar, stiker: empat.map((id, i) => ({ jenis: 'gambar', id, bingkai: i < 3 })), gambar: Object.fromEntries(empat.map((id) => [id, FOTO])) });
cek('3 foto + 1 foto jadi stiker diterima', r.status === 200, r);
r = await api('surat', { ...dasar, stiker: [{ jenis: 'gambar', id: 'g1' }] });
cek('stiker tanpa gambarnya ditolak', r.status === 400, r);
r = await api('buka', { id: 'takadaya' });
cek('surat yang tidak ada = 404', r.status === 404, r);

console.log(gagal ? `\n${gagal} tes gagal.` : '\nSemua tes lolos.');
process.exitCode = gagal ? 1 : 0;
