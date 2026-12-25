export type ThemePreset = 'espresso' | 'emerald' | 'terracotta' | 'ink' | 'cobalt' | 'rose';
export type SurfaceMode = 'light' | 'warm' | 'dark';

export type LinkKind =
  | 'instagram'
  | 'tiktok'
  | 'gofood'
  | 'grabfood'
  | 'shopeefood'
  | 'tokopedia'
  | 'shopee'
  | 'youtube'
  | 'website'
  | 'promo'
  | 'custom';

export type BusinessLink = {
  label: string;
  url: string;
  kind: LinkKind;
  subtitle?: string;
  badge?: string;
};

/** Day index: 0 = Minggu, 1 = Senin, ..., 6 = Sabtu. Format HH:MM (24h). */
export type DaySchedule = {
  open: string;
  close: string;
} | null;

export type WeeklySchedule = Record<0 | 1 | 2 | 3 | 4 | 5 | 6, DaySchedule>;

export type CatalogItem = {
  name: string;
  price: number;
  desc?: string;
  badge?: string;
  soldOut?: boolean;
};

export type CatalogCategory = {
  name: string;
  items: CatalogItem[];
};

export type BusinessConfig = {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  logoUrl?: string;
  /** Optional editorial cover banner image (e.g. "/covers/kopi-senja.jpg"). */
  coverUrl?: string;
  /** Optional short editorial highlights (e.g. ["Wi-Fi Kencang", "Biji Arabika Gayo"]). */
  highlights?: string[];
  initials?: string;
  theme: {
    preset: ThemePreset;
    surface?: SurfaceMode;
    /** Optional hex color override (e.g. "#2F5233"). */
    accent?: string;
  };
  whatsapp?: {
    phone: string;
    label?: string;
    message?: string;
  };
  hours?: {
    timezone?: 'Asia/Jakarta' | 'Asia/Makassar' | 'Asia/Jayapura';
    summary: string;
    schedule?: WeeklySchedule;
  };
  links: BusinessLink[];
  location?: {
    address: string;
    area?: string;
    mapsUrl: string;
    note?: string;
  };
  catalog?: {
    /** Tab label, e.g. "Menu", "Katalog", "Layanan" */
    tabLabel?: string;
    note?: string;
    /** Adds a quick "Pesan" WhatsApp action on each available item. */
    orderViaWhatsapp?: boolean;
    categories: CatalogCategory[];
  };
  /** Keep false on free tier so the subtle "Dirakit oleh Rakit Works" credit shows. */
  hideBranding?: boolean;
};
