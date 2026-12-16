import {
  Bike,
  Globe,
  Link2,
  Play,
  ShoppingBag,
  Sparkles,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
import type { LinkKind } from '@/lib/types';

export function WhatsAppIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2Zm5.8 14.07c-.24.68-1.42 1.3-1.97 1.38-.5.07-1.15.1-1.86-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.04-2.48.27-.3.6-.37.8-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.85 2.07.92 2.22.08.15.13.33.03.53-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.12 1.35 2.42 1.5.3.15.48.13.65-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.08.13.08.73-.17 1.42Z" />
    </svg>
  );
}

function InstagramIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function TikTokIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07Z" />
    </svg>
  );
}

const PLATFORM_STYLE: Record<LinkKind, { bg: string; color: string }> = {
  instagram: { bg: '#E1306C18', color: '#E1306C' },
  tiktok: { bg: '#71717A22', color: 'currentColor' },
  gofood: { bg: '#EE273718', color: '#E02424' },
  grabfood: { bg: '#00B14F18', color: '#009E47' },
  shopeefood: { bg: '#EE4D2D18', color: '#EE4D2D' },
  tokopedia: { bg: '#03AC0E18', color: '#03AC0E' },
  shopee: { bg: '#EE4D2D18', color: '#EE4D2D' },
  youtube: { bg: '#FF000018', color: '#DC2626' },
  website: { bg: '#2563EB18', color: '#2563EB' },
  promo: { bg: '#D9770618', color: '#D97706' },
  custom: { bg: '#71717A18', color: '#71717A' },
};

export function PlatformBadge({ kind, isDark }: { kind: LinkKind; isDark: boolean }) {
  const base = PLATFORM_STYLE[kind] ?? PLATFORM_STYLE.custom;
  const color = kind === 'tiktok' ? (isDark ? '#F4F4F5' : '#111113') : base.color;

  const icon = (() => {
    switch (kind) {
      case 'instagram':
        return <InstagramIcon className="h-[18px] w-[18px]" />;
      case 'tiktok':
        return <TikTokIcon className="h-[17px] w-[17px]" />;
      case 'gofood':
      case 'grabfood':
        return <Bike className="h-[18px] w-[18px]" />;
      case 'shopeefood':
        return <UtensilsCrossed className="h-[17px] w-[17px]" />;
      case 'tokopedia':
        return <Store className="h-[18px] w-[18px]" />;
      case 'shopee':
        return <ShoppingBag className="h-[18px] w-[18px]" />;
      case 'youtube':
        return <Play className="h-[17px] w-[17px]" />;
      case 'website':
        return <Globe className="h-[18px] w-[18px]" />;
      case 'promo':
        return <Sparkles className="h-[18px] w-[18px]" />;
      default:
        return <Link2 className="h-[18px] w-[18px]" />;
    }
  })();

  return (
    <span
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
      style={{ backgroundColor: base.bg, color }}
    >
      {icon}
    </span>
  );
}
