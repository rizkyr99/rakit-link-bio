import type { BusinessConfig } from '@/lib/types';

export const kopiSenja: BusinessConfig = {
  slug: 'kopi-senja',
  name: 'Kedai Kopi Senja',
  category: 'Kedai Kopi & Roti',
  tagline: 'Kopi susu gula aren, seduhan manual, dan teman kerja yang tenang di pusat kota.',
  coverUrl: '/covers/kopi-senja.jpg',
  highlights: ['Arabika Gayo', 'Wi-Fi Kencang', 'Parkir Luas'],
  initials: 'KS',
  theme: {
    preset: 'espresso',
    surface: 'warm',
  },
  whatsapp: {
    phone: '081234567890',
    label: 'Pesan / Reservasi via WhatsApp',
    message: 'Halo Kedai Kopi Senja, saya ingin tanya menu / pesan:',
  },
  hours: {
    timezone: 'Asia/Jakarta',
    summary: 'Setiap hari, 08.00–22.00 WIB',
    schedule: {
      1: { open: '08:00', close: '22:00' },
      2: { open: '08:00', close: '22:00' },
      3: { open: '08:00', close: '22:00' },
      4: { open: '08:00', close: '22:00' },
      5: { open: '08:00', close: '23:00' },
      6: { open: '08:00', close: '23:00' },
      0: { open: '09:00', close: '22:00' },
    },
  },
  links: [
    {
      label: 'Pesan di GoFood',
      subtitle: 'Pengantaran cepat & promo ongkir',
      url: 'https://gofood.co.id',
      kind: 'gofood',
      badge: 'Promo',
    },
    {
      label: 'Pesan di GrabFood',
      subtitle: 'Tersedia paket bundling 2 gelas',
      url: 'https://food.grab.com',
      kind: 'grabfood',
    },
    {
      label: 'Pesan di ShopeeFood',
      url: 'https://shopee.co.id',
      kind: 'shopeefood',
    },
    {
      label: 'Instagram @kopisenja.id',
      subtitle: 'Menu musiman & jadwal live acoustic',
      url: 'https://instagram.com',
      kind: 'instagram',
    },
    {
      label: 'TikTok @kopisenja.id',
      url: 'https://tiktok.com',
      kind: 'tiktok',
    },
  ],
  location: {
    address: 'Jl. Jenderal Sudirman No. 48, Ilir Timur I',
    area: 'Palembang, Sumatera Selatan',
    mapsUrl: 'https://maps.google.com/?q=Palembang',
    note: 'Parkir motor & mobil tersedia di halaman samping.',
  },
  catalog: {
    tabLabel: 'Menu',
    note: 'Harga sudah termasuk pajak. Tersedia opsi oat milk (+Rp 6.000).',
    orderViaWhatsapp: true,
    categories: [
      {
        name: 'Kopi',
        items: [
          {
            name: 'Kopi Susu Gula Aren',
            price: 20000,
            desc: 'Double espresso, susu segar, gula aren organik',
            badge: 'Favorit',
          },
          {
            name: 'Americano',
            price: 16000,
            desc: 'Panas atau es, biji Arabika Gayo',
          },
          {
            name: 'Cappuccino',
            price: 24000,
            desc: 'Microfoam lembut, rasa seimbang',
          },
          {
            name: 'V60 Manual Brew',
            price: 26000,
            desc: 'Pilihan single origin mingguan',
            badge: 'Baru',
          },
        ],
      },
      {
        name: 'Non-Kopi',
        items: [
          {
            name: 'Matcha Latte',
            price: 25000,
            desc: 'Ceremonial grade matcha dengan susu segar',
            badge: 'Favorit',
          },
          {
            name: 'Cokelat Klasik',
            price: 22000,
            desc: 'Dark chocolate 70%, tidak terlalu manis',
          },
          {
            name: 'Lychee Tea',
            price: 18000,
            desc: 'Teh melati dingin dengan buah leci utuh',
          },
        ],
      },
      {
        name: 'Makanan',
        items: [
          {
            name: 'Roti Bakar Cokelat Keju',
            price: 19000,
            desc: 'Roti tebal panggang mentega, meses & keju parut',
          },
          {
            name: 'Pisang Goreng Wijen',
            price: 15000,
            desc: 'Isi 5 potong, hangat & renyah',
          },
          {
            name: 'Croissant Butter',
            price: 24000,
            desc: 'Dipanggang segar setiap pagi',
            soldOut: true,
          },
        ],
      },
    ],
  },
};
