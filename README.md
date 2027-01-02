# Portofolio Pebry Andrian — Pixel Space

Portofolio satu halaman bertema **pixel art luar angkasa**, dibangun dengan
**Next.js 16 (App Router) + React 19 + TypeScript**. Semua ilustrasi (roket,
astronaut, planet, UFO, satelit, ikon) digambar langsung di `<canvas>` dari
sprite pixel — tanpa file gambar raster.

## 1. Menjalankan proyek

Butuh **Node.js 20+**.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build + type check
npm run start    # jalankan hasil build
npm run lint     # ESLint
```

## 2. Struktur folder

```
src/
├─ app/
│  ├─ layout.tsx        # font (Press Start 2P, VT323), metadata, SEO
│  ├─ page.tsx          # beranda → <SpacePortfolio />
│  ├─ globals.css       # seluruh gaya halaman (tema luar angkasa)
│  ├─ not-found.tsx     # halaman 404 pixel
│  ├─ robots.ts / sitemap.ts / icon.svg
├─ components/space/
│  ├─ SpacePortfolio.tsx # orkestrasi: langit, scroll, GSAP, navigasi, loader
│  ├─ HeroScene.tsx      # peluncuran roket (pin + scrub)
│  ├─ PilotSection.tsx   # kartu pilot + ganti baju astronaut
│  ├─ WorksSection.tsx   # planet pemilih proyek/sertifikat/penghargaan
│  ├─ MissionLogSection.tsx # galeri "Log Misi" (zoom + memudar saat scroll)
│  ├─ galleryArt.ts      # 8 ilustrasi pixel-art galeri di <canvas>
│  ├─ OrbitSection.tsx   # jalur orbit pendidikan & pengalaman
│  ├─ SignalSection.tsx  # kontak, buku tamu lokal, benda melayang
│  ├─ Loader.tsx         # layar loading roket
│  ├─ pixels.ts          # palet, sprite, planet, noise
│  ├─ sky.ts / scene.ts  # langit bintang & adegan peluncuran di canvas
│  ├─ loadGsap.ts        # muat GSAP + ScrollTrigger dari CDN saat dibutuhkan
│  └─ PixelSprite.tsx    # komponen canvas sprite/planet
├─ data/
│  └─ portfolio.ts       # ⭐ semua isi portofolio diedit di sini
└─ types/gsap.d.ts       # tipe minimal GSAP
```

## 3. Mengisi data → `src/data/portfolio.ts`

Semua teks dan tautan ada di satu file. Yang dikosongkan tampil sebagai
placeholder abu-abu di halaman.

```ts
export const portfolio: PortfolioData = {
  nama: "Pebry Andrian",
  peran: "Web Developer",
  fokus: "Web Development",
  lokasi: "Bandung, Indonesia",
  bio: "",
  cv: "",                 // link Google Drive atau "/cv.pdf"

  foto: "/pilot.webp", // tampilan awal (setengah badan)
  fotoHover: "",          // saat hover (kosong = astronaut pixel)

  pendidikan: [...],
  pengalaman: [...],
  proyek: [...],          // nama, deskripsi, teknologi, link, gambar
  sertifikat: [...],      // nama, penerbit, tahun, link
  penghargaan: [...],
  galeri: [...],          // foto, judul (kosong = ilustrasi pixel bawaan)
  skill: [...],           // benda melayang di bagian bawah
  kontak: { instagram, github, linkedin, tiktok, email },
  url: "https://pebryandrian.my.id", // ganti sebelum deploy (SEO/OG)
};
```

- `foto` (tampilan awal) dan `fotoHover` (saat hover) sebaiknya berupa
  potret setengah badan dengan bingkai yang sama. Jika `fotoHover` kosong,
  hover menampilkan astronaut pixel setengah badan bawaan yang siluetnya
  sudah disesuaikan dengan `foto`.

- Jumlah planet kategori (`proyek`, `sertifikat`, `penghargaan`) mengikuti
  panjang array secara otomatis. Tambah/hapus baris sesukamu.
- `skill` mengisi chip yang melayang dan bisa digeser/dilempar.
- `galeri` mengisi 8 kartu "Log Misi" tanpa caption/judul di kartu (maks. 8
  slot; urutan = tata letak, urutan muncul, dan urutan memudar). `judul` hanya
  dipakai sebagai label aksesibilitas. Kosongkan `foto` untuk ilustrasi
  pixel bertema, atau isi path foto di `public/` (mis. `"/gallery/log-01.webp"`).
  Tata letak bawaan: 7 kartu potret 3:4 dan 1 kartu lebar 4:3 di tengah
  (slot 8) untuk foto lanskap. Foto di `public/gallery/log-*.webp` sudah
  dioptimalkan (sisi panjang maks. 1400px, WebP).
- `kontak` cukup diisi username (mis. `"pebry"`) atau URL lengkap.
- `pendidikan` dan `pengalaman` membentuk jalur orbit zigzag.

## 4. Perilaku halaman

- **Loader:** roket + meter progres; klik untuk melewati.
- **Peluncuran:** saat scroll, roket meluncur, awan & tanah bergeser, lalu
  muncul "WELCOME TO MY PORTFOLIO" (dipin 240% lalu scrub).
- **Pilot:** arahkan kursor (desktop) untuk menampilkan astronaut hanya di
  area sekitar kursor. Tidak ada aksi klik/ketuk; tampilan diam selalu foto.
- **Jalur:** tepat di bawah Pilot; garis orbit terisi saat di-scroll, entri
  aktif menyala.
- **Karya:** pilih planet untuk berganti kategori. Kartu tampil sebagai rel
  horizontal (bisa diseret, digeser dengan tombol panah, atau `Shift` +
  roda); di desktop rel menempel di layar sehingga scroll ke bawah menggeser
  kartu ke samping dulu sebelum halaman lanjut.
- **Log misi:** galeri kartu foto tersebar acak (tidak berurutan); zoom
  kamera sudah berjalan sejak awal scroll sehingga kartu muncul satu per
  satu di tengah zoom, lalu kartu yang lebih dulu muncul lebih dulu memudar
  perlahan (FIFO) — kartu baru berdatangan sementara kartu lama menghilang,
  tidak berbarengan — hingga semuanya hilang. Di desktop bagian menempel
  satu layar selama animasi; di layar sempit efek tetap jalan saat menggulir
  tanpa pin.
- **Sinyal:** buku tamu disimpan di `localStorage` browser (mode contoh).
- **Benda melayang:** chip skill memantul, bisa diseret dan dilempar.
- **Menu samping/bawah** mengikuti bagian aktif; UFO menandai menu aktif,
  roket kecil menandai progres scroll.
- **Animasi otomatis:** loader dan seluruh animasi scroll langsung berjalan
  saat halaman pertama dibuka.

## 5. Teknis

- GSAP 3.12.5 + ScrollTrigger dimuat dari CDN (cdnjs), hanya untuk halaman ini
  dan hanya saat animasi dimulai. Bila CDN gagal dimuat, halaman tetap tampil
  tanpa animasi scroll.
- Font: **Press Start 2P** (judul/label) dan **VT323** (isi), di-optimalkan
  lewat `next/font/google` (tanpa request ke Google saat runtime).
- Semua interaksi, kanvas, dan animasi ada di client component; metadata/SEO
  tetap dirender di server (`src/app/layout.tsx`).
- Deploy: `netlify.toml` sudah disiapkan untuk Netlify (`@netlify/plugin-nextjs`);
  Vercel juga langsung mendeteksi Next.js. Ganti `portfolio.url` sebelum deploy.
