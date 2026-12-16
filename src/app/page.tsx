import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, QrCode } from 'lucide-react';
import { BUSINESSES, getBusiness } from '@/data';
import BioPage from '@/components/BioPage';
import { resolveTheme } from '@/lib/themes';
import { getInitials } from '@/lib/helpers';

const standaloneSlug = process.env.NEXT_PUBLIC_SITE_SLUG?.trim();

export function generateMetadata(): Metadata {
  if (standaloneSlug) {
    const biz = getBusiness(standaloneSlug);
    if (biz) {
      return {
        title: `${biz.name} · ${biz.category}`,
        description: biz.tagline,
        openGraph: {
          title: biz.name,
          description: biz.tagline,
          type: 'website',
        },
      };
    }
  }
  return {
    title: 'Rakit Bio | Contoh Halaman Link & Menu Digital',
    description: 'Template halaman link-in-bio, menu digital, dan lokasi bisnis oleh Rakit Works.',
  };
}

export default function HomePage() {
  if (standaloneSlug) {
    const biz = getBusiness(standaloneSlug);
    if (biz) {
      return <BioPage business={biz} standalone />;
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F6F7] px-4 py-14 text-[#111113]">
      <main className="mx-auto max-w-2xl">
        <div className="mb-10">
          <a
            href="https://rakit.works"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-3 py-1 text-[12px] font-semibold text-[#52525B] hover:text-[#111113]"
          >
            <span>Rakit Works · Template Link-in-Bio</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <h1 className="mt-4 font-display text-[32px] font-bold leading-tight tracking-[-0.02em] sm:text-[38px]">
            Halaman profil, tautan, &amp; menu digital untuk bisnis.
          </h1>
          <p className="mt-2.5 text-[15.5px] leading-[1.6] text-[#52525B]">
            Pengganti Linktree yang lebih rapi, cepat dibuka di HP, lengkap dengan tombol WhatsApp, menu/katalog, jam buka otomatis, dan Google Maps.
          </p>
        </div>

        <div className="space-y-3">
          {BUSINESSES.map((biz) => {
            const theme = resolveTheme(biz.theme.preset, biz.theme.surface, biz.theme.accent);
            return (
              <div
                key={biz.slug}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-display text-[17px] font-bold"
                    style={{ backgroundColor: theme.accent, color: theme.accentText }}
                  >
                    {getInitials(biz.name, biz.initials)}
                  </div>
                  <div>
                    <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#71717A]">
                      {biz.category}
                    </p>
                    <h2 className="font-display text-[18px] font-bold leading-snug">{biz.name}</h2>
                    <p className="text-[13px] text-[#71717A]">/{biz.slug}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/${biz.slug}/qr`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] px-3.5 py-2 text-[13px] font-semibold text-[#52525B] hover:text-[#111113]"
                  >
                    <QrCode className="h-4 w-4" />
                    <span>Kartu QR</span>
                  </Link>
                  <Link
                    href={`/${biz.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#111113] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#27272A]"
                  >
                    <span>Buka</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <footer className="mt-12 border-t border-[#E4E4E7] pt-6 text-[13.5px] text-[#71717A]">
          Ingin halaman seperti ini untuk usaha Anda?{' '}
          <a
            href="https://rakit.works/#booking"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#111113] hover:underline"
          >
            Ngobrol dengan Rakit Works →
          </a>
        </footer>
      </main>
    </div>
  );
}
