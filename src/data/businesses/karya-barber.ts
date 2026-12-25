import type { BusinessConfig } from '@/lib/types';

export const karyaBarber: BusinessConfig = {
  slug: 'karya-barber',
  name: 'Karya Barbershop',
  category: 'Grooming & Haircut',
  tagline: 'Potongan rapi, konsultasi gaya rambut, tanpa buru-buru. Booking slot dulu biar tidak antre.',
  coverUrl: '/covers/karya-barber.jpg',
  highlights: ['By Appointment', 'Hot Towel Included', 'Free Hair Wash'],
  initials: 'KB',
  theme: {
    preset: 'emerald',
    surface: 'dark',
  },
  whatsapp: {
    phone: '081298765432',
    label: 'Booking Kursi via WhatsApp',
    message: 'Halo Karya Barbershop, saya mau booking jadwal potong rambut:',
  },
  hours: {
    timezone: 'Asia/Jakarta',
    summary: 'Selasa–Minggu, 10.00–21.00 WIB (Senin tutup)',
    schedule: {
      1: null,
      2: { open: '10:00', close: '21:00' },
      3: { open: '10:00', close: '21:00' },
      4: { open: '10:00', close: '21:00' },
      5: { open: '13:00', close: '21:00' },
      6: { open: '10:00', close: '21:00' },
      0: { open: '10:00', close: '20:00' },
    },
  },
  links: [
    {
      label: 'Lihat Hasil Potongan di Instagram',
      subtitle: '@karyabarber.id · Update setiap minggu',
      url: 'https://instagram.com',
      kind: 'instagram',
    },
    {
      label: 'Produk Pomade & Hair Powder',
      subtitle: 'Tersedia di Tokopedia Official',
      url: 'https://tokopedia.com',
      kind: 'tokopedia',
    },
    {
      label: 'Shopee Karya Grooming',
      url: 'https://shopee.co.id',
      kind: 'shopee',
    },
    {
      label: 'TikTok @karyabarber.id',
      url: 'https://tiktok.com',
      kind: 'tiktok',
    },
  ],
  location: {
    address: 'Jl. Veteran No. 112B, Ruko Blok C',
    area: 'Palembang, Sumatera Selatan',
    mapsUrl: 'https://maps.google.com/?q=Palembang',
    note: 'Di sebelah apotek, ruko berplang hijau tua.',
  },
  catalog: {
    tabLabel: 'Layanan',
    note: 'Semua paket haircut sudah termasuk cuci rambut, pijat bahu ringan, dan styling.',
    orderViaWhatsapp: true,
    categories: [
      {
        name: 'Haircut',
        items: [
          {
            name: 'Signature Haircut',
            price: 55000,
            desc: 'Konsultasi, potong, cuci, hot towel & styling (~40 mnt)',
            badge: 'Favorit',
          },
          {
            name: 'Kids Haircut',
            price: 40000,
            desc: 'Untuk usia di bawah 12 tahun',
          },
          {
            name: 'Beard Trim & Shave',
            price: 30000,
            desc: 'Rapikan jenggot & kumis dengan hot towel',
          },
        ],
      },
      {
        name: 'Treatment',
        items: [
          {
            name: 'Haircut + Hair Spa',
            price: 85000,
            desc: 'Perawatan kulit kepala & pijat relaksasi (~60 mnt)',
            badge: 'Hemat',
          },
          {
            name: 'Down Perm',
            price: 120000,
            desc: 'Merapikan rambut samping agar tidak mengembang',
          },
        ],
      },
    ],
  },
};
