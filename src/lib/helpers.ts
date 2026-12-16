import type { WeeklySchedule } from './types';

export const DAY_NAMES_ID: Record<0 | 1 | 2 | 3 | 4 | 5 | 6, string> = {
  1: 'Senin',
  2: 'Selasa',
  3: 'Rabu',
  4: 'Kamis',
  5: 'Jumat',
  6: 'Sabtu',
  0: 'Minggu',
};

export const DAY_ORDER: (0 | 1 | 2 | 3 | 4 | 5 | 6)[] = [1, 2, 3, 4, 5, 6, 0];

export function formatRupiah(amount: number): string {
  return `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`;
}

/** Normalizes Indonesian/international phone inputs into clean digits for wa.me links. */
export function normalizeWhatsApp(raw: string): string | null {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) digits = `62${digits.slice(1)}`;
  return digits.length >= 9 && digits.length <= 15 ? digits : null;
}

export function buildWhatsAppUrl(phone: string, message?: string): string | null {
  const normalized = normalizeWhatsApp(phone);
  if (!normalized) return null;
  const query = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${normalized}${query}`;
}

export function getInitials(name: string, explicit?: string): string {
  if (explicit) return explicit.slice(0, 2).toUpperCase();
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'RW';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export type OpenStatus = {
  isOpen: boolean;
  label: string;
  detail: string;
  todayDay: 0 | 1 | 2 | 3 | 4 | 5 | 6;
};

/** Evaluates live open/closed status in the business's Indonesian timezone. */
export function getOpenStatus(
  schedule: WeeklySchedule,
  timezone: 'Asia/Jakarta' | 'Asia/Makassar' | 'Asia/Jayapura' = 'Asia/Jakarta',
  now: Date = new Date()
): OpenStatus {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const weekdayMap: Record<string, 0 | 1 | 2 | 3 | 4 | 5 | 6> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  const wd = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  const todayDay = weekdayMap[wd] ?? 1;
  const currentMins = (hour === 24 ? 0 : hour) * 60 + minute;

  const today = schedule[todayDay];
  if (today) {
    const openMins = toMinutes(today.open);
    const closeMins = toMinutes(today.close);
    const isOvernight = closeMins <= openMins;
    const openNow = isOvernight
      ? currentMins >= openMins || currentMins < closeMins
      : currentMins >= openMins && currentMins < closeMins;

    if (openNow) {
      return {
        isOpen: true,
        label: 'Buka sekarang',
        detail: `Tutup pukul ${today.close}`,
        todayDay,
      };
    }

    if (currentMins < openMins) {
      return {
        isOpen: false,
        label: 'Tutup',
        detail: `Buka hari ini pukul ${today.open}`,
        todayDay,
      };
    }
  }

  // Look ahead for next open day.
  for (let offset = 1; offset <= 7; offset++) {
    const nextDay = ((todayDay + offset) % 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6;
    const slot = schedule[nextDay];
    if (slot) {
      return {
        isOpen: false,
        label: 'Tutup',
        detail: offset === 1 ? `Buka besok ${slot.open}` : `Buka ${DAY_NAMES_ID[nextDay]} ${slot.open}`,
        todayDay,
      };
    }
  }

  return { isOpen: false, label: 'Tutup', detail: '', todayDay };
}

export function getSiteOrigin(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://bio.rakit.works').replace(/\/$/, '');
}
