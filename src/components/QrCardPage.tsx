'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { ArrowLeft, Download, Printer } from 'lucide-react';
import type { BusinessConfig } from '@/lib/types';
import { resolveTheme } from '@/lib/themes';
import { getInitials } from '@/lib/helpers';

async function buildTableCardPng(
  url: string,
  business: BusinessConfig,
  accent: string
): Promise<string> {
  const W = 1200;
  const H = 1600;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Warm archival card stock background
  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(0, 0, W, H);

  // Subtle double-line editorial border frame
  ctx.strokeStyle = `${accent}40`;
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.strokeStyle = `${accent}20`;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(64, 64, W - 128, H - 128);

  // Top centered accent flourish bar
  ctx.fillStyle = accent;
  ctx.fillRect((W - 140) / 2, 48, 140, 10);

  // Category eyebrow
  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = '600 28px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.fillText(business.category.toUpperCase(), W / 2, 175, W - 200);

  // Serif business name
  ctx.fillStyle = '#1C1915';
  ctx.font = '600 76px Fraunces, Georgia, serif';
  ctx.fillText(business.name, W / 2, 265, W - 200);

  // Subtitle
  ctx.fillStyle = '#5C5349';
  ctx.font = '500 34px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  const subtitle = business.catalog
    ? 'Scan untuk menu, tautan & lokasi'
    : 'Scan untuk info & tautan resmi';
  ctx.fillText(subtitle, W / 2, 330, W - 200);

  // Framed QR container
  const boxSize = 780;
  const boxX = (W - boxSize) / 2;
  const boxY = 410;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(boxX, boxY, boxSize, boxSize);
  ctx.strokeStyle = '#E5DED2';
  ctx.lineWidth = 3;
  ctx.strokeRect(boxX, boxY, boxSize, boxSize);

  const qr = new Image();
  qr.src = await QRCode.toDataURL(url, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 720,
    color: { dark: '#1C1915', light: '#FFFFFF' },
  });
  await qr.decode();
  ctx.drawImage(qr, boxX + 30, boxY + 30, 720, 720);

  // Monospace URL strip
  ctx.fillStyle = '#1C1915';
  ctx.font = '600 32px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(url.replace(/^https?:\/\//, ''), W / 2, 1295, W - 200);

  // Hairline divider
  ctx.strokeStyle = '#E5DED2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 120, 1365);
  ctx.lineTo(W / 2 + 120, 1365);
  ctx.stroke();

  if (!business.hideBranding) {
    ctx.fillStyle = '#7A7165';
    ctx.font = '400 26px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
    ctx.fillText('Dirakit oleh Rakit Works · rakit.works', W / 2, H - 120);
  }

  return canvas.toDataURL('image/png');
}

function triggerDownload(dataUrl: string, filename: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

export default function QrCardPage({ business }: { business: BusinessConfig }) {
  const theme = resolveTheme(business.theme.preset, 'warm', business.theme.accent);
  const isStandalone = process.env.NEXT_PUBLIC_SITE_SLUG?.trim() === business.slug;
  const [liveUrl, setLiveUrl] = useState('');
  const [qrUrl, setQrUrl] = useState('');

  useEffect(() => {
    let active = true;
    const target = isStandalone
      ? window.location.origin
      : `${window.location.origin}/${business.slug}`;
    QRCode.toDataURL(target, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 640,
      color: { dark: '#1C1915', light: '#FFFFFF' },
    }).then((dataUrl) => {
      if (!active) return;
      setLiveUrl(target);
      setQrUrl(dataUrl);
    });
    return () => {
      active = false;
    };
  }, [business.slug, isStandalone]);

  const handleDownloadCard = async () => {
    if (!liveUrl) return;
    const png = await buildTableCardPng(liveUrl, business, theme.accent);
    triggerDownload(png, `${business.slug}-kartu-qr.png`);
  };

  return (
    <div
      className="tactile-grain min-h-screen px-4 py-8 text-[#1C1915]"
      style={{
        backgroundColor: '#F2ECE1',
        backgroundImage: theme.pageAmbient,
      }}
    >
      <div className="mx-auto max-w-[430px] animate-fade-up">
        <div className="mb-5 flex items-center justify-between print:hidden">
          <Link
            href={isStandalone ? '/' : `/${business.slug}`}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#594D43] transition-colors hover:text-[#1C1915]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke profil</span>
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD5C5] bg-[#FDFBF7] px-3.5 py-1.5 text-[13px] font-medium text-[#594D43] transition-colors hover:text-[#1C1915]"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Cetak</span>
          </button>
        </div>

        {/* Printed Tabletop Standee Preview */}
        <div
          className="relative overflow-hidden rounded-[28px] border border-[#DFD5C5] bg-[#FFFDF9] p-4 print:rounded-none print:border-0 print:shadow-none"
          style={{ boxShadow: theme.shadowCard }}
        >
          {/* Inner Editorial Frame */}
          <div
            className="relative rounded-[20px] border px-6 py-8 text-center"
            style={{ borderColor: `${theme.accent}33` }}
          >
            {/* Top Centered Accent Notch */}
            <div
              className="absolute left-1/2 top-0 h-1.5 w-16 -translate-x-1/2 rounded-b-full"
              style={{ backgroundColor: theme.accent }}
            />

            {/* Monogram Emblem */}
            <div
              className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-xl font-serif text-[17px] font-semibold"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              {getInitials(business.name, business.initials)}
            </div>

            <p
              className="text-[10.5px] font-semibold uppercase tracking-[0.18em]"
              style={{ color: theme.accent }}
            >
              {business.category}
            </p>
            <h1 className="mt-1 font-serif text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[#1C1915]">
              {business.name}
            </h1>
            <p className="mt-1.5 text-[13.5px] text-[#5C5349]">
              {business.catalog
                ? 'Scan untuk menu, tautan & lokasi'
                : 'Scan untuk info & tautan resmi'}
            </p>

            {/* Framed QR Code */}
            <div className="mx-auto my-6 flex h-64 w-64 items-center justify-center rounded-2xl border border-[#E6DFD3] bg-white p-3.5 shadow-sm">
              {qrUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qrUrl} alt={`QR ${business.name}`} className="h-full w-full" />
              ) : (
                <span className="text-[13px] text-[#837365]">Membuat QR…</span>
              )}
            </div>

            {liveUrl && (
              <p className="inline-block max-w-full truncate rounded-full bg-[#F4EEE4] px-3.5 py-1 font-mono text-[12px] font-medium text-[#1C1915]">
                {liveUrl.replace(/^https?:\/\//, '')}
              </p>
            )}

            {!business.hideBranding && (
              <p className="mt-5 border-t border-[#EDE6DA] pt-4 text-[11.5px] text-[#837365]">
                Dirakit oleh <span className="font-serif font-semibold text-[#1C1915]">Rakit Works</span> · rakit.works
              </p>
            )}
          </div>
        </div>

        {/* Download Actions */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 print:hidden">
          <button
            type="button"
            onClick={handleDownloadCard}
            disabled={!liveUrl}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-[13.5px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            style={{ backgroundColor: theme.accent }}
          >
            <Download className="h-4 w-4" />
            <span>Unduh Kartu PNG</span>
          </button>
          <button
            type="button"
            onClick={() => qrUrl && triggerDownload(qrUrl, `${business.slug}-qr.png`)}
            disabled={!qrUrl}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFD5C5] bg-[#FDFBF7] px-4 py-3 text-[13.5px] font-semibold text-[#1C1915] transition-colors hover:bg-[#F5EFE5] disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            <span>Unduh QR Saja</span>
          </button>
        </div>
      </div>
    </div>
  );
}
