'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { ArrowLeft, Download, Printer } from 'lucide-react';
import type { BusinessConfig } from '@/lib/types';
import { resolveTheme } from '@/lib/themes';

async function buildTableCardPng(url: string, business: BusinessConfig, accent: string): Promise<string> {
  const W = 1200;
  const H = 1600;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Subtle top accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, W, 28);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#111113';
  ctx.font = '700 76px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.fillText(business.name, W / 2, 200, W - 160);

  ctx.fillStyle = '#52525B';
  ctx.font = '500 40px Inter, system-ui, sans-serif';
  const subtitle = business.catalog ? 'Scan untuk menu, tautan & lokasi' : 'Scan untuk info & tautan resmi';
  ctx.fillText(subtitle, W / 2, 275, W - 160);

  const qr = new Image();
  qr.src = await QRCode.toDataURL(url, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 860,
    color: { dark: '#111113', light: '#FFFFFF' },
  });
  await qr.decode();
  ctx.drawImage(qr, (W - 860) / 2, 360, 860, 860);

  ctx.fillStyle = '#111113';
  ctx.font = '600 34px Inter, system-ui, sans-serif';
  ctx.fillText(url.replace(/^https?:\/\//, ''), W / 2, 1320, W - 160);

  if (!business.hideBranding) {
    ctx.fillStyle = '#71717A';
    ctx.font = '400 28px Inter, system-ui, sans-serif';
    ctx.fillText('Dirakit oleh Rakit Works · rakit.works', W / 2, H - 84);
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
  const theme = resolveTheme(business.theme.preset, 'light', business.theme.accent);
  const isStandalone = process.env.NEXT_PUBLIC_SITE_SLUG?.trim() === business.slug;
  const [liveUrl, setLiveUrl] = useState('');
  const [qrUrl, setQrUrl] = useState('');

  useEffect(() => {
    let active = true;
    const target = isStandalone ? window.location.origin : `${window.location.origin}/${business.slug}`;
    QRCode.toDataURL(target, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 640,
      color: { dark: '#111113', light: '#FFFFFF' },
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
    <div className="min-h-screen bg-[#F6F6F7] px-4 py-8 text-[#111113]">
      <div className="mx-auto max-w-[420px]">
        <div className="mb-5 flex items-center justify-between print:hidden">
          <Link
            href={isStandalone ? '/' : `/${business.slug}`}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#52525B] hover:text-[#111113]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke profil</span>
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[13px] font-medium text-[#52525B] hover:text-[#111113]"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Cetak</span>
          </button>
        </div>

        <div className="overflow-hidden rounded-3xl border border-[#E4E4E7] bg-white shadow-sm print:border-0 print:shadow-none">
          <div className="h-2.5 w-full" style={{ backgroundColor: theme.accent }} />
          <div className="p-8 text-center">
            <p
              className="mb-1 text-[11.5px] font-semibold uppercase tracking-wider"
              style={{ color: theme.accent }}
            >
              {business.category}
            </p>
            <h1 className="font-display text-[26px] font-bold leading-tight">{business.name}</h1>
            <p className="mt-1.5 text-[14px] text-[#52525B]">
              {business.catalog ? 'Scan untuk menu, tautan & lokasi' : 'Scan untuk info & tautan resmi'}
            </p>

            <div className="mx-auto my-6 flex h-64 w-64 items-center justify-center rounded-2xl border border-[#E4E4E7] bg-white p-3">
              {qrUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qrUrl} alt={`QR ${business.name}`} className="h-full w-full" />
              ) : (
                <span className="text-[13px] text-[#71717A]">Membuat QR…</span>
              )}
            </div>

            {liveUrl && (
              <p className="truncate text-[13px] font-semibold text-[#111113]">
                {liveUrl.replace(/^https?:\/\//, '')}
              </p>
            )}
            {!business.hideBranding && (
              <p className="mt-4 text-[12px] text-[#71717A]">Dirakit oleh Rakit Works · rakit.works</p>
            )}
          </div>
        </div>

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
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-3 text-[13.5px] font-semibold text-[#111113] transition-colors hover:bg-[#F4F4F5] disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            <span>Unduh QR Saja</span>
          </button>
        </div>
      </div>
    </div>
  );
}
