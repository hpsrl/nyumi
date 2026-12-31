![Nyumi, amplop kecil yang mengedip di malam tahun baru dengan tulisan Buka aku!](pratinjau.jpg)

# Nyumi

**Surat digital yang tersegel, dikirim lewat link, dan hilang sendiri dalam 24 jam.**

*New year, new me.* Coba di **[nyumi.me](https://nyumi.me)**

> **In short:** Nyumi lets you write a sealed digital letter, decorate it, and share it as a link. The receiver plays a tiny game to open it and can reply. No account needed, and everything expires in 24 hours. Built with plain HTML, CSS, and JavaScript.

## Kenapa Nyumi dibuat

Tahun baru sering jadi waktu kita ingin memulai sesuatu: bilang suka, minta maaf, berterima kasih, atau menulis resolusi yang tidak cuma jadi wacana. Masalahnya, kata-kata itu sering sudah diketik panjang di chat, lalu dihapus lagi.

Nyumi memberi tempat khusus untuk mengatakannya. Suratnya tersegel, dibuka pelan-pelan, lalu hilang. Jadi yang penting bukan disimpan, tapi **berani dikirim**.

Namanya dari *new me*, diucapkan "nyu-mi".

## Yang bisa dilakukan

- **Lima suasana**: Resolusi, Suka, Maaf, Makasih, dan Random. Masing-masing punya dunia, warna, dan tulisan tangan sendiri.
- **Hias suratmu** dengan 85 stiker asli Nyumi, sampai 3 foto berbingkai, dan stiker dari gambarmu sendiri.
- **Tambah satu lagu**. Cari judul apa saja, atau pilih dari 126 lagu yang sudah dipilihkan sesuai suasananya.
- **Kunci dengan kode rahasia**, kalau isinya cuma boleh dibaca satu orang.
- **Buka sambil bermain**. Penerima menarik bintang seperti ketapel, mengetuk hati, mengusap air mata, memekarkan bunga, atau menangkap amplop yang kabur.
- **Balas suratnya**. Pengirim punya link pribadi untuk melihat apakah suratnya sudah dibuka dan membaca balasannya.
- **Tanpa akun**, dan nama pengirim boleh dikosongkan.

## Cara kerjanya

```mermaid
flowchart LR
    A[Pengirim menulis<br/>dan menghias] --> B[Surat disegel]
    B --> C[Link surat<br/>nyumi.me/kR7mPq2x]
    B --> D[Link pribadi<br/>milik pengirim]
    C --> E[Penerima bermain<br/>dan membuka amplop]
    E --> F[Penerima membalas]
    F --> D
    B -.-> G[24 jam kemudian<br/>surat hilang]
```

## Privasi dan keamanan

| Hal | Yang dilakukan Nyumi |
|---|---|
| Isi surat | Tidak ikut dikirim selama amplopnya masih tertutup |
| Umur surat | Tidak bisa dibuka lagi setelah 24 jam. Datanya lalu dihapus oleh pembersihan otomatis harian, termasuk foto dan balasannya |
| Kode rahasia | Disimpan sebagai hash (scrypt), bukan kode aslinya. Salah 5 kali, terkunci 15 menit |
| Link surat | 8 karakter acak, sekitar 97 triliun kemungkinan |
| Foto | Dikecilkan di browser, lalu disimpan di tempat privat dan dibuka dengan link sementara |
| Database | Tidak bisa diakses langsung oleh publik, hanya lewat server |
| Spam | Maksimal 30 surat per jam dari satu jaringan dan 20 balasan per surat |

Surat Nyumi **tidak dienkripsi ujung ke ujung**, jadi pengelola database secara teknis bisa melihat isinya. Jangan menulis kata sandi, nomor rekening, atau data penting lain di dalamnya.

## Teknologi

| Bagian | Yang dipakai |
|---|---|
| Tampilan | HTML, CSS, dan JavaScript biasa, tanpa framework dan tanpa proses build |
| Gambar | SVG yang digambar langsung di kode |
| Server | Vercel Functions (Node.js) |
| Database dan foto | Supabase (Postgres dan Storage) |
| Musik | iTunes Search API dari Apple, cuplikan 30 detik |

<details>
<summary><b>Isi foldernya</b></summary>

```text
index.html         semua halaman
style.css          warna, huruf, dan tata letak
app.js             alur utama: menulis, menyegel, membuka, membalas
amplop.js          permainan dan animasi membuka amplop
nyumi.js           karakter dan logo Nyumi
lucu.js            stiker hewan, makanan, dan benda kecil
latar.js           pemandangan tiap suasana
stiker.js          saran dan pencarian stiker
musik.js           saran lagu, pencarian, dan pemutarnya
demo.js            mode coba tanpa server
pratinjau.jpg      gambar saat link dibagikan

api/               pintu masuk server
  surat.js         menyimpan surat baru
  intip.js         data amplop yang masih tertutup
  buka.js          isi surat
  balas.js         mengirim balasan
  balasan.js       membaca balasan
  lagu.js          mencari lagu
  pengaturan.js    pengaturan untuk browser
  bersih.js        menghapus surat lama
  cek.js           memeriksa semua sambungan

lib/               fungsi yang dipakai bersama oleh api/
supabase.sql       isi database
vercel.json        pengaturan Vercel
server-lokal.js    menjalankan Nyumi di laptop
tes-backend.js     tes otomatis untuk server
```

</details>

## Menjalankan di laptop

**Cuma ingin melihat-lihat?** Buka `index.html` di browser. Nyumi berjalan dalam mode coba, dan suratnya hanya tersimpan di browser itu.

**Versi lengkap** butuh Node.js 22 atau lebih baru dan proyek Supabase:

1. Jalankan isi `supabase.sql` di Supabase, lewat SQL Editor.
2. Salin contoh pengaturannya, lalu isi nilainya:

   ```bash
   cp .env.example .env
   ```

3. Jalankan Nyumi, lalu buka <http://localhost:3000>:

   ```bash
   npm run lokal
   ```

4. Uji servernya dari terminal lain:

   ```bash
   npm run tes
   ```

| Pengaturan | Isi | Wajib |
|---|---|---|
| `SUPABASE_URL` | Alamat proyek Supabase | Ya |
| `SUPABASE_SECRET_KEY` | Secret key Supabase | Ya |
| `GIPHY_API_KEY` | Kunci GIPHY untuk stiker tambahan | Tidak |

File `.env` berisi kunci rahasia dan sudah diatur supaya tidak ikut ke GitHub.

## Memasang di internet

1. Impor repo ini di [Vercel](https://vercel.com/new) dengan preset **Other**, tanpa perintah build.
2. Isi pengaturan di atas pada bagian **Environment Variables**.
3. Setelah selesai, buka `/api/cek`. Kalau tertulis `"siap":true`, semuanya sudah tersambung.
4. Uji versi online-nya:

   ```bash
   npm run tes -- https://alamat-websitemu.vercel.app
   ```

## Bantuan yang dipakai

Karya ini dibuat untuk **OC Koding Mini Challenge: dari 0 jadi 1 karya**, dengan bantuan:

- **Claude (Anthropic)**, AI yang membantu menulis kode, menggambar SVG dan stiker, memilih lagu, menguji, dan menyusun dokumentasi ini
- **Supabase** untuk database dan penyimpanan foto
- **Vercel** untuk menjalankan website
- **iTunes Search API (Apple)** untuk pencarian dan cuplikan lagu, *provided courtesy of iTunes*
- **Google Fonts**: Zen Maru Gothic, Darumadrop One, Playpen Sans, Caveat, Klee One, Gaegu, dan Shantell Sans
- **GIPHY**, pilihan tambahan untuk stiker kalau kuncinya diisi

Lagu dan sampulnya tetap milik artis dan pemegang haknya masing-masing.
