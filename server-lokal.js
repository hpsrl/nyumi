// Menjalankan website di laptop: npm run lokal, lalu buka http://localhost:3000
// Di Vercel file ini tidak dipakai.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const JENIS = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', jpg: 'image/jpeg' };
const API = ['surat', 'intip', 'buka', 'balas', 'balasan', 'pengaturan', 'bersih', 'cek', 'lagu'];
const PORT = process.env.PORT || 3000;

createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost');

    if (pathname.startsWith('/api/')) {
      const nama = pathname.slice(5);
      if (!API.includes(nama)) return res.writeHead(404).end();
      const fungsi = (await import(`./api/${nama}.js`))[req.method];
      if (!fungsi) return res.writeHead(405).end();

      const potongan = [];
      for await (const p of req) potongan.push(p);
      const jawaban = await fungsi(new Request('http://localhost' + req.url, {
        method: req.method,
        headers: { 'x-forwarded-for': req.headers['x-forwarded-for'] || '' },
        body: req.method === 'GET' ? undefined : Buffer.concat(potongan),
      }));
      res.writeHead(jawaban.status, Object.fromEntries(jawaban.headers));
      return res.end(await jawaban.text());
    }

    // Link pendek seperti /kR7mPq2x membuka halaman yang sama (di Vercel diatur di vercel.json)
    const file = pathname === '/' || /^\/[A-Za-z0-9]{8}$/.test(pathname) ? 'index.html' : pathname.slice(1);
    if (!/^[\w-]+\.(html|css|js|jpg)$/.test(file)) return res.writeHead(404).end();
    const isi = await readFile(new URL(file, import.meta.url));
    res.writeHead(200, { 'Content-Type': JENIS[file.split('.').pop()] }).end(isi);
  } catch (e) {
    if (e.code !== 'ENOENT') console.error(e);
    if (!res.headersSent) res.writeHead(e.code === 'ENOENT' ? 404 : 500);
    res.end();
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Buka http://localhost:${PORT}`));
