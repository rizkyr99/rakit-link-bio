'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  MapPin,
  Minus,
  Plus,
  QrCode,
  Share2,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type { BusinessConfig } from '@/lib/types';
import { resolveTheme } from '@/lib/themes';
import {
  DAY_NAMES_ID,
  DAY_ORDER,
  buildWhatsAppUrl,
  formatRupiah,
  getInitials,
  getOpenStatus,
  type OpenStatus,
} from '@/lib/helpers';
import { PlatformBadge, WhatsAppIcon } from './PlatformIcon';

export default function BioPage({
  business,
  standalone = false,
}: {
  business: BusinessConfig;
  standalone?: boolean;
}) {
  const theme = resolveTheme(business.theme.preset, business.theme.surface, business.theme.accent);
  const hasCatalog = Boolean(business.catalog && business.catalog.categories.length > 0);
  const canOrderCatalog = Boolean(business.catalog?.orderViaWhatsapp && business.whatsapp);
  const [activeTab, setActiveTab] = useState<'links' | 'catalog'>('links');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [hoursOpen, setHoursOpen] = useState(false);
  const [shared, setShared] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [openStatus, setOpenStatus] = useState<OpenStatus | null>(null);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [orderNote, setOrderNote] = useState('');

  useEffect(() => {
    if (!business.hours?.schedule) return;
    const update = () =>
      setOpenStatus(getOpenStatus(business.hours!.schedule!, business.hours!.timezone ?? 'Asia/Jakarta'));
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, [business.hours]);

  const primaryWaUrl = business.whatsapp
    ? buildWhatsAppUrl(
        business.whatsapp.phone,
        business.whatsapp.message || `Halo ${business.name}, saya lihat dari halaman profil Anda.`
      )
    : null;

  const itemKey = (catName: string, itemName: string) => `${catName}::${itemName}`;

  const adjustQty = (key: string, delta: number) => {
    setCart((prev) => {
      const nextQty = (prev[key] || 0) + delta;
      if (nextQty <= 0) {
        const next = { ...prev };
        delete next[key];
        if (Object.keys(next).length === 0) setCartOpen(false);
        return next;
      }
      return { ...prev, [key]: Math.min(nextQty, 99) };
    });
  };

  const clearCart = () => {
    setCart({});
    setOrderNote('');
    setCartOpen(false);
  };

  const selectedItems = useMemo(() => {
    if (!business.catalog) return [];
    const list: { key: string; name: string; price: number; qty: number }[] = [];
    for (const cat of business.catalog.categories) {
      for (const item of cat.items) {
        if (item.soldOut) continue;
        const key = itemKey(cat.name, item.name);
        const qty = cart[key] || 0;
        if (qty > 0) list.push({ key, name: item.name, price: item.price, qty });
      }
    }
    return list;
  }, [business.catalog, cart]);

  const totalQty = useMemo(() => selectedItems.reduce((sum, it) => sum + it.qty, 0), [selectedItems]);
  const totalPrice = useMemo(
    () => selectedItems.reduce((sum, it) => sum + it.price * it.qty, 0),
    [selectedItems]
  );

  const orderWaUrl = useMemo(() => {
    if (!business.whatsapp || selectedItems.length === 0) return null;
    const lines = selectedItems.map(
      (it) => `• ${it.qty}x ${it.name} — ${formatRupiah(it.price * it.qty)}`
    );
    const noteLine = orderNote.trim() ? `\nCatatan: ${orderNote.trim()}` : '';
    const msg = `Halo ${business.name}, saya mau pesan:\n\n${lines.join('\n')}\n\nEstimasi total: ${formatRupiah(totalPrice)}${noteLine}`;
    return buildWhatsAppUrl(business.whatsapp.phone, msg);
  }, [business.name, business.whatsapp, orderNote, selectedItems, totalPrice]);

  const categoryNames = useMemo(
    () => (business.catalog ? ['Semua', ...business.catalog.categories.map((c) => c.name)] : []),
    [business.catalog]
  );

  const visibleCategories = useMemo(() => {
    if (!business.catalog) return [];
    if (selectedCategory === 'Semua') return business.catalog.categories;
    return business.catalog.categories.filter((c) => c.name === selectedCategory);
  }, [business.catalog, selectedCategory]);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: business.name, text: business.tagline, url });
        return;
      } catch {
        // User cancelled or share unsupported; fall back to copy.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShared(true);
      setTimeout(() => setShared(false), 1800);
    } catch {}
  };

  const handleCopyAddress = async () => {
    if (!business.location) return;
    const full = business.location.area
      ? `${business.location.address}, ${business.location.area}`
      : business.location.address;
    try {
      await navigator.clipboard.writeText(full);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 1800);
    } catch {}
  };

  const qrHref = standalone ? `/${business.slug}/qr` : `/${business.slug}/qr`;

  return (
    <div
      className={`min-h-screen px-4 py-6 sm:py-10 ${totalQty > 0 ? 'pb-28 sm:pb-32' : ''}`}
      style={{ backgroundColor: theme.pageBg, color: theme.textPrimary }}
    >
      <main className="mx-auto w-full max-w-[440px]">
        {/* Top utility row */}
        <div className="mb-4 flex items-center justify-end gap-2">
          <Link
            href={qrHref}
            aria-label="Lihat dan unduh kartu QR"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-medium transition-opacity hover:opacity-80"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.border,
              color: theme.textSecondary,
            }}
          >
            <QrCode className="h-3.5 w-3.5" />
            <span>QR</span>
          </Link>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Bagikan halaman"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-medium transition-opacity hover:opacity-80"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.border,
              color: theme.textSecondary,
            }}
          >
            {shared ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Share2 className="h-3.5 w-3.5" />}
            <span>{shared ? 'Link tersalin' : 'Bagikan'}</span>
          </button>
        </div>

        {/* Block 1: Profile header */}
        <header className="mb-6 flex flex-col items-center text-center">
          {business.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={business.logoUrl}
              alt={business.name}
              className="mb-4 h-20 w-20 rounded-2xl border object-cover shadow-sm"
              style={{ borderColor: theme.border }}
            />
          ) : (
            <div
              className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl font-display text-[26px] font-bold tracking-tight shadow-sm"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              {getInitials(business.name, business.initials)}
            </div>
          )}

          <span
            className="mb-2 inline-flex items-center rounded-full px-3 py-1 text-[11.5px] font-semibold uppercase tracking-wider"
            style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
          >
            {business.category}
          </span>

          <h1 className="font-display text-[26px] font-bold leading-tight tracking-[-0.02em]">
            {business.name}
          </h1>

          {business.tagline && (
            <p
              className="mt-2 max-w-[360px] text-[14.5px] leading-[1.55]"
              style={{ color: theme.textSecondary }}
            >
              {business.tagline}
            </p>
          )}

          {/* Live open/closed pill + expandable weekly hours */}
          {business.hours && (
            <div className="mt-4 w-full">
              <button
                type="button"
                onClick={() => business.hours?.schedule && setHoursOpen((o) => !o)}
                disabled={!business.hours.schedule}
                aria-expanded={hoursOpen}
                className="mx-auto inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-opacity hover:opacity-90 disabled:cursor-default"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.border,
                  color: theme.textSecondary,
                }}
              >
                {openStatus ? (
                  <>
                    <span
                      className={`h-2 w-2 rounded-full ${openStatus.isOpen ? 'bg-emerald-500' : 'bg-rose-500'}`}
                    />
                    <span style={{ color: theme.textPrimary }} className="font-semibold">
                      {openStatus.label}
                    </span>
                    {openStatus.detail && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{openStatus.detail}</span>
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <Clock className="h-3.5 w-3.5" />
                    <span>{business.hours.summary}</span>
                  </>
                )}
                {business.hours.schedule && (
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${hoursOpen ? 'rotate-180' : ''}`}
                  />
                )}
              </button>

              {hoursOpen && business.hours.schedule && (
                <div
                  className="mt-2.5 rounded-2xl border p-4 text-left text-[13px]"
                  style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
                >
                  <p
                    className="mb-2 text-[11.5px] font-semibold uppercase tracking-wider"
                    style={{ color: theme.textMuted }}
                  >
                    Jam Operasional
                  </p>
                  <ul className="space-y-1.5">
                    {DAY_ORDER.map((day) => {
                      const slot = business.hours!.schedule![day];
                      const isToday = openStatus?.todayDay === day;
                      return (
                        <li
                          key={day}
                          className="flex items-center justify-between"
                          style={{
                            color: isToday ? theme.textPrimary : theme.textSecondary,
                            fontWeight: isToday ? 600 : 400,
                          }}
                        >
                          <span>
                            {DAY_NAMES_ID[day]}
                            {isToday ? ' (Hari ini)' : ''}
                          </span>
                          <span className="tabular-nums">
                            {slot ? `${slot.open} – ${slot.close}` : 'Tutup'}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          )}
        </header>

        {/* Block 2: Primary WhatsApp CTA */}
        {primaryWaUrl && (
          <div className="mb-5">
            <a
              href={primaryWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#1F9D55] px-5 py-3.5 text-[15px] font-semibold text-white shadow-sm transition-transform active:scale-[0.99] hover:bg-[#1B8A4A]"
            >
              <WhatsAppIcon className="h-5 w-5 shrink-0" />
              <span>{business.whatsapp?.label || 'Hubungi via WhatsApp'}</span>
            </a>
          </div>
        )}

        {/* Block 3: Tab switcher (Links / Embedded Digital Menu) */}
        {hasCatalog && (
          <div
            role="tablist"
            aria-label="Konten bisnis"
            className="mb-5 grid grid-cols-2 gap-1 rounded-2xl border p-1"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
          >
            {[
              { id: 'links' as const, label: 'Tautan' },
              { id: 'catalog' as const, label: business.catalog?.tabLabel || 'Menu' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[14px] font-semibold transition-all"
                  style={
                    active
                      ? { backgroundColor: theme.accent, color: theme.accentText }
                      : { color: theme.textSecondary }
                  }
                >
                  <span>{tab.label}</span>
                  {tab.id === 'catalog' && totalQty > 0 && (
                    <span
                      className="inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums"
                      style={
                        active
                          ? { backgroundColor: `${theme.accentText}26`, color: theme.accentText }
                          : { backgroundColor: theme.accentSoft, color: theme.accent }
                      }
                    >
                      {totalQty}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Tab Panel A: Links */}
        {activeTab === 'links' && (
          <section aria-label="Tautan" className="space-y-2.5">
            {business.links.map((item) => (
              <a
                key={`${item.kind}-${item.label}`}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3.5 rounded-2xl border p-3.5 transition-all hover:-translate-y-0.5 active:translate-y-0"
                style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
              >
                <PlatformBadge kind={item.kind} isDark={theme.isDark} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[14.5px] font-semibold">{item.label}</span>
                    {item.badge && (
                      <span
                        className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold"
                        style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                  {item.subtitle && (
                    <p
                      className="mt-0.5 truncate text-[12.5px]"
                      style={{ color: theme.textMuted }}
                    >
                      {item.subtitle}
                    </p>
                  )}
                </div>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  style={{ color: theme.textMuted }}
                />
              </a>
            ))}
          </section>
        )}

        {/* Tab Panel B: Embedded Digital Menu / Catalog */}
        {activeTab === 'catalog' && business.catalog && (
          <section aria-label={business.catalog.tabLabel || 'Menu'} className="space-y-4">
            {/* Category filter pills */}
            {categoryNames.length > 2 && (
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
                {categoryNames.map((cat) => {
                  const selected = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className="shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors"
                      style={
                        selected
                          ? {
                              backgroundColor: theme.accent,
                              borderColor: theme.accent,
                              color: theme.accentText,
                            }
                          : {
                              backgroundColor: theme.cardBg,
                              borderColor: theme.border,
                              color: theme.textSecondary,
                            }
                      }
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Category cards */}
            <div className="space-y-4">
              {visibleCategories.map((cat) => (
                <div
                  key={cat.name}
                  className="overflow-hidden rounded-2xl border"
                  style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
                >
                  <div
                    className="border-b px-4 py-2.5"
                    style={{ borderColor: theme.border, backgroundColor: theme.cardMutedBg }}
                  >
                    <h2
                      className="text-[12px] font-semibold uppercase tracking-wider"
                      style={{ color: theme.textSecondary }}
                    >
                      {cat.name}
                    </h2>
                  </div>

                  <ul className="divide-y" style={{ borderColor: theme.border }}>
                    {cat.items.map((item) => {
                      const key = itemKey(cat.name, item.name);
                      const qty = cart[key] || 0;
                      const selectable = canOrderCatalog && !item.soldOut;

                      return (
                        <li
                          key={item.name}
                          className={`flex items-start justify-between gap-3 px-4 py-3.5 transition-colors ${item.soldOut ? 'opacity-50' : ''}`}
                          style={{
                            borderColor: theme.border,
                            backgroundColor: qty > 0 ? theme.accentSoft : undefined,
                          }}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="text-[14.5px] font-semibold leading-snug">{item.name}</p>
                              {item.soldOut ? (
                                <span
                                  className="rounded px-1.5 py-0.5 text-[10.5px] font-semibold uppercase"
                                  style={{ backgroundColor: theme.cardMutedBg, color: theme.textMuted }}
                                >
                                  Habis
                                </span>
                              ) : item.badge ? (
                                <span
                                  className="rounded px-1.5 py-0.5 text-[10.5px] font-semibold"
                                  style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
                                >
                                  {item.badge}
                                </span>
                              ) : null}
                            </div>
                            {item.desc && (
                              <p
                                className="mt-1 text-[12.5px] leading-[1.45]"
                                style={{ color: theme.textMuted }}
                              >
                                {item.desc}
                              </p>
                            )}
                          </div>

                          <div className="flex shrink-0 flex-col items-end gap-2">
                            <span className="text-[14px] font-semibold tabular-nums">
                              {formatRupiah(item.price)}
                            </span>
                            {selectable && (
                              qty > 0 ? (
                                <div
                                  className="inline-flex items-center gap-1 rounded-xl border p-0.5"
                                  style={{
                                    borderColor: theme.accent,
                                    backgroundColor: theme.cardBg,
                                  }}
                                >
                                  <button
                                    type="button"
                                    onClick={() => adjustQty(key, -1)}
                                    aria-label={`Kurangi ${item.name}`}
                                    className="flex h-6 w-6 items-center justify-center rounded-lg transition-opacity hover:opacity-80"
                                    style={{ color: theme.accent }}
                                  >
                                    <Minus className="h-3.5 w-3.5" />
                                  </button>
                                  <span className="min-w-[20px] text-center text-[13px] font-bold tabular-nums">
                                    {qty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => adjustQty(key, 1)}
                                    aria-label={`Tambah ${item.name}`}
                                    className="flex h-6 w-6 items-center justify-center rounded-lg transition-opacity hover:opacity-90"
                                    style={{ backgroundColor: theme.accent, color: theme.accentText }}
                                  >
                                    <Plus className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => adjustQty(key, 1)}
                                  aria-label={`Pilih ${item.name}`}
                                  className="inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[12px] font-semibold transition-colors hover:opacity-85"
                                  style={{
                                    borderColor: theme.border,
                                    backgroundColor: theme.cardMutedBg,
                                    color: theme.textPrimary,
                                  }}
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                  <span>Tambah</span>
                                </button>
                              )
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>

            {business.catalog.note && (
              <p className="px-1 text-center text-[12.5px] leading-[1.5]" style={{ color: theme.textMuted }}>
                {business.catalog.note}
              </p>
            )}
          </section>
        )}

        {/* Block 4: Location & Google Maps card */}
        {business.location && (
          <section
            aria-label="Lokasi"
            className="mt-6 rounded-2xl border p-4"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
          >
            <div className="flex items-start gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
              >
                <MapPin className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: theme.textMuted }}>
                  Lokasi
                </p>
                <p className="mt-0.5 text-[14.5px] font-semibold leading-snug">
                  {business.location.address}
                </p>
                {business.location.area && (
                  <p className="text-[13px]" style={{ color: theme.textSecondary }}>
                    {business.location.area}
                  </p>
                )}
                {business.location.note && (
                  <p className="mt-1 text-[12.5px]" style={{ color: theme.textMuted }}>
                    {business.location.note}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-3.5 flex gap-2">
              <a
                href={business.location.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13.5px] font-semibold transition-opacity hover:opacity-90"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                <span>Buka di Google Maps</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={handleCopyAddress}
                aria-label="Salin alamat"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-[13px] font-medium transition-opacity hover:opacity-80"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.cardMutedBg,
                  color: theme.textSecondary,
                }}
              >
                {copiedAddress ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                <span>{copiedAddress ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>
          </section>
        )}

        {/* Block 5: Subtle Rakit Works attribution */}
        {!business.hideBranding && (
          <footer className="mt-8 pb-4 text-center">
            <a
              href={`https://rakit.works?ref=bio-${business.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-opacity hover:opacity-90"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.border,
                color: theme.textMuted,
              }}
            >
              <span>Dirakit oleh</span>
              <span style={{ color: theme.textPrimary }} className="font-semibold">
                Rakit Works
              </span>
            </a>
          </footer>
        )}
      </main>

      {/* Multi-select floating order bar + review drawer */}
      {totalQty > 0 && orderWaUrl && (
        <>
          {cartOpen && (
            <div
              className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 p-4 sm:items-center"
              onClick={() => setCartOpen(false)}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Ringkasan pesanan"
                className="w-full max-w-[440px] overflow-hidden rounded-3xl border shadow-xl"
                style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
                onClick={(e) => e.stopPropagation()}
              >
                <div
                  className="flex items-center justify-between border-b px-5 py-4"
                  style={{ borderColor: theme.border }}
                >
                  <div>
                    <h2 className="font-display text-[17px] font-bold">Ringkasan Pilihan</h2>
                    <p className="text-[12.5px]" style={{ color: theme.textMuted }}>
                      {totalQty} item dipilih
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={clearCart}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus semua</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCartOpen(false)}
                      aria-label="Tutup ringkasan"
                      className="flex h-8 w-8 items-center justify-center rounded-lg"
                      style={{ backgroundColor: theme.cardMutedBg, color: theme.textSecondary }}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <ul className="max-h-[260px] divide-y overflow-y-auto px-5" style={{ borderColor: theme.border }}>
                  {selectedItems.map((it) => (
                    <li
                      key={it.key}
                      className="flex items-center justify-between gap-3 py-3"
                      style={{ borderColor: theme.border }}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-semibold">{it.name}</p>
                        <p className="text-[12.5px] tabular-nums" style={{ color: theme.textMuted }}>
                          {formatRupiah(it.price * it.qty)}
                        </p>
                      </div>
                      <div
                        className="inline-flex items-center gap-1 rounded-xl border p-0.5"
                        style={{ borderColor: theme.border, backgroundColor: theme.cardMutedBg }}
                      >
                        <button
                          type="button"
                          onClick={() => adjustQty(it.key, -1)}
                          aria-label={`Kurangi ${it.name}`}
                          className="flex h-6 w-6 items-center justify-center rounded-lg"
                          style={{ color: theme.textPrimary }}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[20px] text-center text-[13px] font-bold tabular-nums">
                          {it.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustQty(it.key, 1)}
                          aria-label={`Tambah ${it.name}`}
                          className="flex h-6 w-6 items-center justify-center rounded-lg"
                          style={{ backgroundColor: theme.accent, color: theme.accentText }}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="space-y-3 border-t p-5" style={{ borderColor: theme.border }}>
                  <input
                    type="text"
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                    maxLength={140}
                    placeholder="Catatan (opsional), mis. less sugar, meja 4, jam 15.00"
                    className="w-full rounded-xl border px-3.5 py-2.5 text-[13.5px] focus:outline-none"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.cardMutedBg,
                      color: theme.textPrimary,
                    }}
                  />

                  <div className="flex items-center justify-between text-[14.5px]">
                    <span style={{ color: theme.textSecondary }}>Estimasi total</span>
                    <span className="font-display text-[17px] font-bold tabular-nums">
                      {formatRupiah(totalPrice)}
                    </span>
                  </div>

                  <a
                    href={orderWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1F9D55] px-5 py-3.5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#1B8A4A]"
                  >
                    <WhatsAppIcon className="h-5 w-5 shrink-0" />
                    <span>Kirim Pesanan ke WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          )}

          <div className="fixed inset-x-0 bottom-4 z-30 px-4">
            <div
              className="mx-auto flex w-full max-w-[440px] items-center gap-2 rounded-2xl border p-2 shadow-lg"
              style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
            >
              <button
                type="button"
                onClick={() => setCartOpen((o) => !o)}
                className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left transition-opacity hover:opacity-85"
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
                >
                  <ShoppingBag className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[12px] font-medium" style={{ color: theme.textMuted }}>
                    {totalQty} item dipilih · Lihat
                  </p>
                  <p className="truncate font-display text-[15px] font-bold tabular-nums">
                    {formatRupiah(totalPrice)}
                  </p>
                </div>
              </button>

              <a
                href={orderWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#1F9D55] px-4 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1B8A4A]"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Pesan WA</span>
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
