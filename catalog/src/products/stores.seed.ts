import type { ProductRecord } from './product.schema.js';
import { SEED_PRODUCTS } from './seed.data.js';

export interface StoreRecord {
  id: string;
  slug: string;
  name: string;
  owner: string;
  category: string;
  city: string;
  isOfficial: boolean;
  verified: boolean;
  rating: number;
  accentColor: string;
  tagline: string;
  whatsapp: string;
  productCount?: number;
}

export const SEED_STORES: StoreRecord[] = [
  {
    id: 'store-official',
    slug: 'compastian-official',
    name: 'Compastian Official',
    owner: 'Compastian Group',
    category: 'Teknologi & Aplikasi',
    city: 'Surabaya',
    isOfficial: true,
    verified: true,
    rating: 5.0,
    accentColor: '#FF6A1A',
    tagline: 'Toko resmi Compastian Group — aplikasi gratis bebas iklan & jasa pembuatan sistem kustom.',
    whatsapp: '6281234567890',
  },
  {
    id: 'store-nusantara-web',
    slug: 'nusantara-web-studio',
    name: 'Nusantara Web Studio',
    owner: 'Raka Pratama',
    category: 'Website & Toko Online',
    city: 'Bandung',
    isOfficial: false,
    verified: true,
    rating: 4.9,
    accentColor: '#38BDF8',
    tagline: 'Spesialis website UMKM, landing page cepat, dan katalog produk siap Google.',
    whatsapp: '6281200000002',
  },
  {
    id: 'store-karya-mobile',
    slug: 'karya-mobile-labs',
    name: 'Karya Mobile Labs',
    owner: 'Dina Maharani',
    category: 'Aplikasi HP',
    city: 'Yogyakarta',
    isOfficial: false,
    verified: true,
    rating: 4.8,
    accentColor: '#10B981',
    tagline: 'Pembuatan aplikasi Android & lintas perangkat untuk usaha dan komunitas.',
    whatsapp: '6281200000003',
  },
  {
    id: 'store-auto-bot',
    slug: 'autobot-indonesia',
    name: 'AutoBot Indonesia',
    owner: 'Fajar Nugroho',
    category: 'Otomatisasi & Bot',
    city: 'Jakarta',
    isOfficial: false,
    verified: true,
    rating: 4.9,
    accentColor: '#F59E0B',
    tagline: 'Bot Telegram, notifikasi pesanan, rekap otomatis & integrasi layanan harian.',
    whatsapp: '6281200000004',
  },
  {
    id: 'store-kasir-kita',
    slug: 'kasirkita-pos',
    name: 'KasirKita POS',
    owner: 'Hendra Wijaya',
    category: 'Kasir & Komputer',
    city: 'Semarang',
    isOfficial: false,
    verified: true,
    rating: 4.8,
    accentColor: '#A78BFA',
    tagline: 'Software kasir offline, stok gudang, dan cetak struk thermal untuk toko.',
    whatsapp: '6281200000005',
  },
  {
    id: 'store-kreatif-ui',
    slug: 'kreatif-ui-kit',
    name: 'Kreatif UI Kit',
    owner: 'Siti Aisyah',
    category: 'Desain & Template',
    city: 'Malang',
    isOfficial: false,
    verified: true,
    rating: 4.9,
    accentColor: '#EC4899',
    tagline: 'Template landing page, UI kit Figma, dan kit branding siap pakai.',
    whatsapp: '6281200000006',
  },
  {
    id: 'store-moment-digital',
    slug: 'moment-digital-invite',
    name: 'Moment Digital',
    owner: 'Tania Putri',
    category: 'Undangan & Event',
    city: 'Denpasar',
    isOfficial: false,
    verified: true,
    rating: 4.9,
    accentColor: '#FB7185',
    tagline: 'Undangan digital pernikahan, seminar, RSVP online & buku ucapan elegan.',
    whatsapp: '6281200000007',
  },
  {
    id: 'store-akademia-dev',
    slug: 'akademia-digital',
    name: 'Akademia Digital',
    owner: 'Budi Santoso',
    category: 'E-Book & Kelas',
    city: 'Medan',
    isOfficial: false,
    verified: true,
    rating: 4.7,
    accentColor: '#14B8A6',
    tagline: 'Panduan praktis membangun bisnis online, SEO pemula, dan otomasi UMKM.',
    whatsapp: '6281200000008',
  },
  {
    id: 'store-data-bijak',
    slug: 'databijak-analytics',
    name: 'DataBijak Analytics',
    owner: 'Arif Rahman',
    category: 'Keuangan & Data',
    city: 'Surabaya',
    isOfficial: false,
    verified: true,
    rating: 4.8,
    accentColor: '#FBBF24',
    tagline: 'Template laporan omzet, dashboard penjualan, dan pembukuan usaha rapi.',
    whatsapp: '6281200000009',
  },
  {
    id: 'store-solusi-it',
    slug: 'solusi-it-nusantara',
    name: 'Solusi IT Nusantara',
    owner: 'Bagas Saputra',
    category: 'Konsultasi & Maintenance',
    city: 'Bekasi',
    isOfficial: false,
    verified: true,
    rating: 4.8,
    accentColor: '#60A5FA',
    tagline: 'Perawatan server, migrasi hosting, backup otomatis, dan konsultasi IT usaha.',
    whatsapp: '6281200000010',
  },
];

const POST_IMAGES = [
  '/brand/posts/classic-project-web.webp',
  '/brand/posts/laravel-crud.webp',
  '/brand/posts/android-kotlin.webp',
  '/brand/posts/automation-builder.webp',
  '/brand/posts/d-slim.webp',
  '/brand/posts/tvku.webp',
  '/brand/posts/ketuk2x.webp',
  '/brand/posts/mynotes.webp',
  '/brand/posts/wedding-invitation.webp',
];

const STORE_TEMPLATES: Record<string, { cat: string; prefix: string; names: string[]; prices: number[]; stack: string[]; img: number }> = {
  'store-official': {
    cat: 'Layanan & Jasa',
    prefix: 'Paket Resmi',
    names: ['Audit Website & SEO Cepat', 'Migrasi Server & Backup', 'Konsultasi Sistem Usaha', 'Setup Email Bisnis Profesional', 'Optimasi Kecepatan Web', 'Integrasi Notifikasi Telegram', 'Template Dokumen SOP Digital', 'Pembuatan Form Order Online', 'Paket Maintenance Bulanan'],
    prices: [350000, 750000, 500000, 450000, 600000, 650000, 0, 400000, 900000],
    stack: ['Compastian', 'Official', 'Support'],
    img: 0,
  },
  'store-nusantara-web': {
    cat: 'Layanan & Jasa',
    prefix: 'Web',
    names: ['Company Profile UMKM', 'Landing Page Promo', 'Toko Online Katalog WA', 'Website Portofolio Pribadi', 'Website Klinik & Dokter', 'Website Sekolah & Kursus', 'Website Properti & Agen', 'Website Restoran & Menu QR', 'Redesign Website Lama', 'Optimasi Mobile & Kecepatan', 'Blog Berita & Artikel', 'Website Travel & Tour', 'Website Rental Mobil', 'Website Bengkel & Servis', 'Website Fotografi', 'Website Laundry & Outlet', 'Website Katering Harian', 'Website Jasa Arsitek', 'Website Komunitas', 'Landing Page Produk Digital'],
    prices: [1200000, 850000, 1500000, 650000, 2200000, 2500000, 2100000, 1300000, 950000, 550000, 1100000, 2300000, 1700000, 1250000, 1000000, 1150000, 1350000, 1900000, 900000, 800000],
    stack: ['Next.js', 'WordPress', 'SEO'],
    img: 0,
  },
  'store-karya-mobile': {
    cat: 'Android',
    prefix: 'App',
    names: ['Aplikasi Catatan Belanja', 'Aplikasi Absensi Karyawan', 'Aplikasi Katalog Produk HP', 'Aplikasi Antrian Klinik', 'Aplikasi Pesan Makanan', 'Aplikasi Booking Lapangan', 'Aplikasi Tracker Kebiasaan', 'Aplikasi Daftar Hutang Piutang', 'Aplikasi Inventori Mini', 'Aplikasi Pengingat Tagihan', 'Aplikasi Cek Harga Grosir', 'Aplikasi Komunitas RT/RW', 'Aplikasi Jadwal Pelajaran', 'Aplikasi Kas Kelas', 'Aplikasi Order Laundry', 'Aplikasi Resep Masakan', 'Aplikasi To-Do Offline', 'Aplikasi Kalkulator Diskon', 'Aplikasi Scanner Dokumen', 'Aplikasi Katalog UMKM'],
    prices: [0, 3200000, 2800000, 3500000, 4200000, 3000000, 0, 150000, 2500000, 0, 2200000, 2900000, 0, 0, 2600000, 0, 0, 0, 1200000, 2400000],
    stack: ['Android', 'Kotlin', 'Expo'],
    img: 2,
  },
  'store-auto-bot': {
    cat: 'Automation',
    prefix: 'Bot',
    names: ['Bot Rekap Order Telegram', 'Bot Notifikasi Pembayaran', 'Bot Pengingat Jadwal Tim', 'Bot Cek Status Website 24/7', 'Bot Balasan Cepat Pelanggan', 'Bot Laporan Harian Excel', 'Bot Backup Data Otomatis', 'Bot Pantau Harga Produk', 'Bot Pencatat Kasir Ringkas', 'Bot Antrian Layanan', 'Bot Pendaftaran Event', 'Bot Pengirim Struk PDF', 'Bot Broadcast Info Promo', 'Bot Absen Harian Grup', 'Bot Integrasi Form Google', 'Bot Ticket Keluhan Pelanggan', 'Bot Konversi File Otomatis', 'Bot Monitor Stok Tipis', 'Bot Cek Resi Pengiriman', 'Bot Alarm Error Server'],
    prices: [650000, 750000, 450000, 500000, 800000, 600000, 700000, 950000, 550000, 650000, 600000, 700000, 500000, 450000, 550000, 900000, 600000, 750000, 500000, 850000],
    stack: ['Telegram Bot', 'Go', 'Python'],
    img: 3,
  },
  'store-kasir-kita': {
    cat: 'Layanan & Jasa',
    prefix: 'POS',
    names: ['Kasir Offline Toko Kelontong', 'Kasir Kafe & Cetak Struk', 'Kasir Apotek & Expired Date', 'Kasir Bengkel & Sparepart', 'Kasir Barbershop & Komisi', 'Kasir Laundry Kiloan', 'Kasir Toko Baju & Ukuran', 'Kasir Percetakan & Nota', 'Kasir Minimarket Barcode', 'Kasir Resto Meja & Dapur', 'Software Stok Gudang', 'Aplikasi Surat Jalan', 'Rekap Shift Kasir Harian', 'Cetak Label Harga Rak', 'Kasir Depot Air & Galon', 'Kasir Toko Bangunan', 'Kasir Konter Pulsa', 'Kasir Bakery & Pre-Order', 'Kasir Petshop & Grooming', 'Addon Backup Cloud Otomatis'],
    prices: [950000, 1500000, 2200000, 1800000, 1200000, 1100000, 1600000, 1750000, 2400000, 2600000, 2000000, 900000, 650000, 500000, 850000, 2100000, 950000, 1400000, 1500000, 450000],
    stack: ['Desktop', 'Kasir', 'Offline'],
    img: 1,
  },
  'store-kreatif-ui': {
    cat: 'Layanan & Jasa',
    prefix: 'UI Kit',
    names: ['Template Landing Page Gelap', 'Template Company Profile Clean', 'Pack 50 Ikon Minimalis', 'Kit Warna Branding UMKM', 'Template Pitch Deck Bisnis', 'Template Proposal Penawaran', 'Template Katalog Instagram', 'Template Banner Promo WebP', 'Design System Toko Online', 'Mockup Presentasi HP & Laptop', 'Template Invoice Modern', 'Template Kartu Nama Digital', 'Template Menu Kafe Cetak', 'Pack Tombol & Form Kaca', 'Template Dashboard Keuangan', 'Template Bio Link UMKM', 'Template Header & Footer Web', 'Template Newsletter Email', 'Pack Ilustrasi Bisnis', 'Template Halaman FAQ'],
    prices: [199000, 249000, 99000, 149000, 189000, 129000, 159000, 99000, 399000, 179000, 79000, 69000, 119000, 149000, 299000, 89000, 129000, 109000, 169000, 79000],
    stack: ['Desain', 'Template', 'Figma'],
    img: 8,
  },
  'store-moment-digital': {
    cat: 'Layanan & Jasa',
    prefix: 'Undangan',
    names: ['Tema Elegan Emas', 'Tema Minimalis Hitam', 'Tema Garden Pastel', 'Tema Adat Jawa Modern', 'Tema Floral Romantis', 'Tema Islamik Kaligrafi', 'Tema Monokrom Simpel', 'Tema Sunset Pantai', 'Undangan Khitanan Anak', 'Undangan Ulang Tahun', 'Undangan Syukuran Rumah', 'Undangan Seminar & Workshop', 'Undangan Reuni Alumni', 'Undangan Buka Bersama', 'Undangan Launching Produk', 'Undangan Akikah Bayi', 'Undangan Halal Bihalal', 'Undangan Wisuda & Pesta', 'Microsite Profil Acara', 'Addon Custom Domain .com'],
    prices: [150000, 150000, 175000, 225000, 199000, 175000, 129000, 199000, 129000, 119000, 129000, 299000, 199000, 149000, 349000, 139000, 149000, 159000, 299000, 250000],
    stack: ['Undangan', 'RSVP', 'WebP'],
    img: 8,
  },
  'store-akademia-dev': {
    cat: 'Mobile & Finance',
    prefix: 'Panduan',
    names: ['E-Book Mulai Bisnis Online', 'Checklist SEO untuk Pemula', 'Template Rencana Konten 30 Hari', 'Kelas Dasar Kelola Keuangan', 'Panduan Foto Produk Pakai HP', 'E-Book Optimasi Profil Google', 'Checklist Keamanan Akun Bisnis', 'Panduan Membuat Katalog WA', 'Kelas Dasar Iklan Digital', 'E-Book Strategi Promo Ramadan', 'Panduan Copywriting Jualan', 'Template SOP Admin Chat', 'Kelas Dasar Automasi Kerja', 'E-Book Riset Produk Laris', 'Panduan Layanan Pelanggan', 'Template Kalender Marketing', 'E-Book Scaling Toko UMKM', 'Panduan Email Bisnis Rapi', 'Checklist Go-Live Website', 'E-Book Dasar Analitik Web'],
    prices: [79000, 49000, 59000, 149000, 69000, 59000, 0, 49000, 199000, 89000, 79000, 69000, 179000, 99000, 59000, 49000, 129000, 0, 0, 79000],
    stack: ['E-Book', 'Panduan', 'UMKM'],
    img: 7,
  },
  'store-data-bijak': {
    cat: 'Mobile & Finance',
    prefix: 'Keuangan',
    names: ['Pembukuan Harian UMKM', 'Rekap Laba Rugi Otomatis', 'Kalkulator Harga Pokok (HPP)', 'Tracker Arus Kas Bulanan', 'Dashboard Omzet Penjualan', 'Template Anggaran Keluarga', 'Catatan Piutang Pelanggan', 'Tracker Biaya Iklan & ROI', 'Rekap Komisi Reseller', 'Kalkulator Target Penjualan', 'Catatan Stok & Modal Awal', 'Template Slip Gaji Sederhana', 'Tracker Tabungan & Investasi', 'Kalkulator Cicilan & Margin', 'Laporan Keuangan Koperasi', 'Tracker Pengeluaran Proyek', 'Kalkulator Pajak UMKM', 'Rekap Penjualan Multi-Toko', 'Dashboard Evaluasi Bulanan', 'Template Dana Darurat'],
    prices: [129000, 179000, 99000, 129000, 299000, 0, 89000, 149000, 119000, 79000, 119000, 69000, 0, 79000, 249000, 149000, 129000, 299000, 199000, 0],
    stack: ['Keuangan', 'Laporan', 'Spreadsheet'],
    img: 7,
  },
  'store-solusi-it': {
    cat: 'Layanan & Jasa',
    prefix: 'IT',
    names: ['Setup Domain & SSL HTTPS', 'Pindah Hosting Tanpa Downtime', 'Backup Otomatis Harian', 'Pembersihan Website Lambat', 'Audit Keamanan Dasar Web', 'Setup Email Domain Kantor', 'Perbaikan Error WordPress', 'Monitoring Uptime 24 Jam', 'Konfigurasi Cloudflare CDN', 'Konsultasi Infrastruktur VPS', 'Setup Docker Development', 'Perbaikan Database Lambat', 'Audit SEO Teknis Lengkap', 'Setup Firewall & Anti-Spam', 'Pendampingan Go-Live Web', 'Troubleshooting Aplikasi Web', 'Optimasi Gambar Massal WebP', 'Setup Redirect & URL Rapi', 'Update Core & Plugin Aman', 'Retainer Support Bulanan'],
    prices: [250000, 500000, 400000, 450000, 650000, 350000, 400000, 300000, 350000, 500000, 750000, 600000, 550000, 450000, 400000, 350000, 250000, 200000, 300000, 1200000],
    stack: ['Server', 'Keamanan', 'Support'],
    img: 1,
  },
};

export function buildAll200Products(): ProductRecord[] {
  const official = SEED_PRODUCTS.map((p) => ({
    ...p,
    storeId: 'store-official',
    storeName: 'Compastian Official',
    isOfficial: true,
  }));

  const all: ProductRecord[] = [...official];
  let seq = 12;

  for (const store of SEED_STORES) {
    const tpl = STORE_TEMPLATES[store.id];
    if (!tpl) continue;
    tpl.names.forEach((title, idx) => {
      const price = tpl.prices[idx] ?? 500000;
      const isFree = price === 0;
      const sku = `CG-${store.id.slice(6, 9).toUpperCase()}-${String(seq++).padStart(3, '0')}`;
      const slug = `${store.slug}-${idx + 1}`;
      const rating = Number((4.6 + ((idx * 7 + store.name.length) % 5) * 0.1).toFixed(1));
      all.push({
        slug,
        sku,
        name: `${tpl.prefix}: ${title}`,
        category: tpl.cat,
        price,
        currency: 'IDR',
        isFree,
        stock: isFree ? 999 : 15 + (idx % 20),
        rating: Math.min(5.0, rating),
        badge: isFree ? 'GRATIS' : store.isOfficial ? 'OFFICIAL' : 'SIAP DISKUSI',
        summary: `${title} oleh ${store.name} (${store.city}). Bisa tanya fitur & nego harga langsung lewat chat.`,
        description: `Produk/layanan ${title} disediakan oleh ${store.name} (${store.city}). Mode demo marketplace: negosiasi harga, detail scope, dan kesepakatan transaksi dilakukan melalui fitur Chat & Nego sebelum pembayaran otomatis diaktifkan.`,
        techStack: tpl.stack,
        image: POST_IMAGES[(tpl.img + idx) % POST_IMAGES.length],
        externalUrl: `https://wa.me/${store.whatsapp}`,
        featured: idx < 2,
        storeId: store.id,
        storeName: store.name,
        isOfficial: store.isOfficial,
      });
    });
  }

  return all;
}
