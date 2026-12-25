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
    <div
      className="tactile-grain min-h-screen px-4 py-8 text-[#1C1915] sm:px-6 sm:py-12"
      style={{
        backgroundColor: '#F3EFE7',
        backgroundImage:
          'radial-gradient(ellipse 80% 380px at 50% -60px, rgba(139, 94, 52, 0.09), transparent 70%)',
      }}
    >
      <main className="mx-auto max-w-4xl animate-fade-up">
        {/* Editorial Masthead */}
        <nav className="mb-12 flex items-center justify-between border-b border-[#DFD8CA] pb-4">
          <div className="flex items-baseline gap-2.5">
            <span className="font-serif text-[20px] font-semibold tracking-[-0.02em]">
              Rakit Bio
            </span>
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7165] sm:inline">
              Edisi Template UMKM
            </span>
          </div>
          <a
            href="https://rakit.works"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#5A5247] transition-colors hover:text-[#1C1915]"
          >
            <span>rakit.works</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </nav>

        {/* Hero Heading */}
        <header className="mb-10 max-w-2xl">
          <p className="font-mono text-[11.5px] font-medium uppercase tracking-[0.16em] text-[#7C5230]">
            Link-in-Bio &amp; Menu Digital
          </p>
          <h1 className="mt-3 font-serif text-[34px] font-semibold leading-[1.1] tracking-[-0.025em] sm:text-[46px]">
            Halaman profil &amp; menu digital yang{' '}
            <span className="italic font-medium text-[#6B4226]">terasa seperti merek Anda.</span>
          </h1>
          <p className="mt-4 text-[15.5px] leading-[1.65] text-[#575046]">
            Pengganti Linktree yang lebih berkarakter dan cepat dibuka di HP — lengkap dengan
            tombol WhatsApp, menu atau daftar layanan dengan keranjang pesanan, jam buka otomatis,
            Google Maps, dan kartu QR siap cetak.
          </p>
        </header>

        {/* Live Theme Showcase Grid */}
        <section aria-label="Contoh halaman bisnis" className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {BUSINESSES.map((biz) => {
            const theme = resolveTheme(biz.theme.preset, biz.theme.surface, biz.theme.accent);
            const menuCount =
              biz.catalog?.categories.reduce((sum, cat) => sum + cat.items.length, 0) ?? 0;

            return (
              <article
                key={biz.slug}
                className="group flex flex-col overflow-hidden rounded-[28px] border transition-transform duration-300 hover:-translate-y-1"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.border,
                  color: theme.textPrimary,
                  boxShadow: theme.shadowCard,
                }}
              >
                {/* Mini Cover Banner */}
                <div
                  className="relative h-40 w-full overflow-hidden"
                  style={{ background: theme.heroGradient }}
                >
                  {biz.coverUrl && (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={biz.coverUrl}
                        alt={`Cover ${biz.name}`}
                        className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(12,11,10,0.18) 0%, rgba(12,11,10,0.45) 100%)',
                        }}
                      />
                    </>
                  )}
                  <span className="absolute right-3.5 top-3.5 rounded-full border border-white/20 bg-black/35 px-2.5 py-1 font-mono text-[11px] font-medium text-white backdrop-blur-md">
                    /{biz.slug}
                  </span>
                </div>

                {/* Card Content */}
                <div className="relative z-10 flex flex-1 flex-col px-6 pb-6 pt-0">
                  <div className="-mt-8 mb-3.5 flex items-end justify-between">
                    <div
                      className="flex h-16 w-16 items-center justify-center rounded-2xl font-serif text-[22px] font-semibold"
                      style={{
                        backgroundColor: theme.accent,
                        color: theme.accentText,
                        boxShadow: `0 0 0 4px ${theme.cardBg}, 0 8px 18px -6px rgba(0,0,0,0.28)`,
                      }}
                    >
                      {getInitials(biz.name, biz.initials)}
                    </div>
                    <span
                      className="rounded-full px-2.5 py-1 font-mono text-[10.5px] font-medium uppercase tracking-wider"
                      style={{ backgroundColor: theme.cardMutedBg, color: theme.textMuted }}
                    >
                      {biz.theme.surface ?? 'light'} · {biz.theme.preset}
                    </span>
                  </div>

                  <p
                    className="text-[11px] font-semibold uppercase tracking-[0.16em]"
                    style={{ color: theme.accentReadable }}
                  >
                    {biz.category}
                  </p>
                  <h2 className="mt-1 font-serif text-[24px] font-semibold leading-tight tracking-[-0.015em]">
                    {biz.name}
                  </h2>
                  <p
                    className="mt-2 line-clamp-2 text-[14px] leading-[1.55]"
                    style={{ color: theme.textSecondary }}
                  >
                    {biz.tagline}
                  </p>

                  <div
                    className="mt-4 flex items-center gap-2 border-t pt-3.5 font-mono text-[11.5px]"
                    style={{ borderColor: theme.border, color: theme.textMuted }}
                  >
                    <span>{biz.links.length} tautan</span>
                    {menuCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {menuCount} {biz.catalog?.tabLabel?.toLowerCase() || 'menu'}
                        </span>
                      </>
                    )}
                    {biz.location && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Maps</span>
                      </>
                    )}
                  </div>

                  <div className="mt-5 flex items-center gap-2">
                    <Link
                      href={`/${biz.slug}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[13.5px] font-semibold transition-opacity hover:opacity-90"
                      style={{ backgroundColor: theme.accent, color: theme.accentText }}
                    >
                      <span>Buka Halaman</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href={`/${biz.slug}/qr`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-[13px] font-semibold transition-opacity hover:opacity-85"
                      style={{
                        borderColor: theme.border,
                        backgroundColor: theme.cardMutedBg,
                        color: theme.textSecondary,
                      }}
                    >
                      <QrCode className="h-4 w-4" />
                      <span>QR</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* Colophon Footer */}
        <footer className="mt-14 flex flex-col justify-between gap-3 border-t border-[#DFD8CA] pt-6 text-[13.5px] text-[#6B6256] sm:flex-row sm:items-center">
          <p>Ingin halaman seperti ini dengan identitas usaha Anda sendiri?</p>
          <a
            href="https://rakit.works/#booking"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#1C1915] hover:underline"
          >
            <span>Ngobrol dengan Rakit Works</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </footer>
      </main>
    </div>
  );
}
