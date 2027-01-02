/**
 * ---------------------------------------------------------------------------
 * ISI DATA PORTOFOLIO DI SINI
 * ---------------------------------------------------------------------------
 * Tulis nilai di antara tanda kutip "...". Yang dikosongkan tampil sebagai
 * placeholder di halaman.
 *
 * Foto: taruh file di folder `public/`, lalu tulis path-nya, contoh:
 *   foto: "/foto.png"
 * CV: tulis link Google Drive atau path file di public, contoh:
 *   cv: "/cv.pdf"
 * ---------------------------------------------------------------------------
 */

export type EducationItem = {
  tempat: string;
  jurusan: string;
  tahun: string;
  keterangan: string;
};

export type ExperienceItem = {
  tempat: string;
  posisi: string;
  tahun: string;
  keterangan: string;
};

export type ProjectItem = {
  nama: string;
  deskripsi: string;
  teknologi: string;
  link: string;
  gambar: string;
};

export type AwardItem = {
  nama: string;
  penerbit: string;
  tahun: string;
  link: string;
};

export type GalleryItem = {
  /** Path foto di folder `public/`, contoh: "/gallery/log-01.webp". Kosong = ilustrasi pixel bawaan. */
  foto: string;
  /** Judul untuk label aksesibilitas kartu (tidak ditampilkan di kartu). */
  judul: string;
};

export type ContactChannels = {
  instagram: string;
  github: string;
  linkedin: string;
  tiktok: string;
  email: string;
};

export type ContactKey = keyof ContactChannels;

export type PortfolioData = {
  nama: string;
  /** Posisi profesional, tampil di hero dan kartu pilot. */
  peran: string;
  /** Bidang keahlian utama, tampil di kartu pilot. */
  fokus: string;
  /** Kota/domisili, tampil di hero dan kartu pilot. */
  lokasi: string;
  bio: string;
  cv: string;

  /** Foto setengah badan tampilan utama (PNG transparan). Kosong = astronaut pixel. */
  foto: string;
  /** Tampilan saat kursor hover (penyibak sorot). Kosong = astronaut pixel. */
  fotoHover: string;

  pendidikan: EducationItem[];
  pengalaman: ExperienceItem[];

  /** Tambah atau hapus baris sesukamu; angka di planet ikut berubah. */
  proyek: ProjectItem[];
  sertifikat: AwardItem[];
  penghargaan: AwardItem[];

  /** Galeri "Log Misi": kartu tersebar yang makin membesar lalu menghilang saat scroll. */
  galeri: GalleryItem[];

  /** Benda melayang di bagian paling bawah, contoh: "HTML", "React". */
  skill: string[];

  /** Cukup tulis username (atau link lengkap). */
  kontak: ContactChannels;

  /** Domain produksi untuk metadata, sitemap, dan OG image. */
  url: string;
};

export const portfolio: PortfolioData = {
  nama: "Pebry Andrian Jr",
  peran: "Full-Stack Developer",
  fokus: "Web Development",
  lokasi: "Bandung, Indonesia",
  bio: "Membangun aplikasi web yang bersih, cepat, dan mudah digunakan — dari antarmuka hingga logika di belakangnya.",
  cv: "/cv.pdf",

  foto: "/pilot.webp", // tampilan awal: foto setengah badan
  fotoHover: "",          // saat hover: kosong = astronaut pixel

  pendidikan: [
    {
      tempat: "Universitas Pasundan",
      jurusan: "Teknik Informatika",
      tahun: "2022 – sekarang",
      keterangan: "Fokus pada pengembangan web modern.",
    },
  ],
  pengalaman: [
    {
      tempat: "GDSC",
      posisi: "Member",
      tahun: "April 2024 – Mei 2026",
      keterangan:
        "Member — Google Developer Student Clubs, komunitas developer mahasiswa.",
    },
    {
      tempat: "MirrorSpace",
      posisi: "Intern — Product/App Planner",
      tahun: "30 Juni – 1 Agustus 2025",
      keterangan:
        "Menyusun rancangan aplikasi mobile MirrorSpace: PRD, design system, kontrak API, keamanan, dan strategi pengujian.",
    },
    {
      tempat: "Invisual Studio",
      posisi: "Intern — Web Developer",
      tahun: "11 Agustus – 26 September 2025",
      keterangan:
        "Mengembangkan website studio Invisual Studio dengan Next.js dan Tailwind CSS.",
    },
  ],

  proyek: [
    {
      nama: "Invisual Work Management",
      deskripsi:
        "Aplikasi work management untuk studio kreatif: proyek, tugas, Kanban, Gantt, Calendar, dan Doc dengan peran PM & Member.",
      teknologi: "Next.js · TypeScript · Supabase · Tailwind CSS",
      link: "https://invisual-five.vercel.app",
      gambar: "/projects/invisual-work-management.jpg",
    },
    {
      nama: "CaptionKu",
      deskripsi:
        "Pembuat caption media sosial & deskripsi produk berbasis AI untuk UMKM Indonesia.",
      teknologi: "Next.js · Google Gemini · TypeScript · Tailwind CSS",
      link: "https://captionku-one.vercel.app",
      gambar: "/projects/captionku.jpg",
    },
    {
      nama: "Jigokubara-Gumi",
      deskripsi:
        "Sistem administrasi organisasi roleplay FiveM: stok brankas, deposit/withdraw, crafting, dan audit log.",
      teknologi: "Next.js · Supabase · Tailwind CSS · Playwright",
      link: "https://jigokubara-gumi.vercel.app",
      gambar: "/projects/jigokubara-gumi.jpg",
    },
    {
      nama: "Invisual Studio",
      deskripsi:
        "Website studio desain visual: identitas visual, ilustrasi, dan desain kemasan.",
      teknologi: "Next.js · TypeScript · Tailwind CSS · Framer Motion",
      link: "https://invisual-studio-one.vercel.app",
      gambar: "/projects/invisual-studio.jpg",
    },
    {
      nama: "UNHEIR",
      deskripsi:
        "Storefront studio clothing independen: katalog, varian warna & ukuran, keranjang, checkout, dan riwayat pesanan.",
      teknologi: "Next.js · Supabase · Tailwind CSS",
      link: "https://unheir.vercel.app",
      gambar: "/projects/unheir.jpg",
    },
    {
      nama: "HB Wallet",
      deskripsi:
        "PWA keuangan pribadi berbahasa Indonesia: catat transaksi, budget, dan insight 50/30/20.",
      teknologi: "Next.js · Supabase · Recharts · Capacitor",
      link: "https://hb-wallet-phi.vercel.app",
      gambar: "/projects/hb-wallet.jpg",
    },
    {
      nama: "Undara",
      deskripsi:
        "Platform undangan pernikahan digital: 6 templat, editor pratinjau langsung, checkout, dan RSVP tamu.",
      teknologi: "Vite · Node.js · SQLite",
      link: "https://github.com/pebryandrian/undara",
      gambar: "/projects/undara.jpg",
    },
  ],
  sertifikat: [],
  penghargaan: [],

  // Kosongkan `foto` untuk memakai ilustrasi pixel-art luar angkasa bawaan.
  // Isi path foto di public/ (mis. "/gallery/log-01.webp") untuk foto asli.
  // Urutan = urutan muncul & menghilang; kartu ke-8 (tengah) berformat lebar.
  galeri: [
    { foto: "/gallery/log-01.webp", judul: "Beres Praktikum" },
    { foto: "/gallery/log-02.webp", judul: "Deadlix" },
    { foto: "/gallery/log-03-v2.webp", judul: "Bukber" },
    { foto: "/gallery/log-04.webp", judul: "UAS Part 1" },
    { foto: "/gallery/log-05.webp", judul: "Praktikum Part 2" },
    { foto: "/gallery/log-06-v2.webp", judul: "Uas part 2" },
    { foto: "/gallery/log-07-v2.webp", judul: "Nongkrong" },
    { foto: "/gallery/log-08-v2.webp", judul: "MABES TIF 2022" },
  ],

  skill: [
    "TypeScript",
    "JavaScript",
    "Next.js",
    "React",
    "Tailwind CSS",
    "Node.js",
    "Supabase",
    "PHP",
    "Laravel",
    "Java",
    "Vite",
    "Git",
  ],

  kontak: {
    instagram: "pebryandriann",
    github: "pebryandrian",
    linkedin: "pebry-andrian-a69b3429a",
    tiktok: "",
    email: "febryandrianjr@gmail.com",
  },

  url: "https://pebryandrian.my.id",
};
