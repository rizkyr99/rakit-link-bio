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
      className={`tactile-grain min-h-screen px-4 py-5 sm:py-10 ${totalQty > 0 ? 'pb-28 sm:pb-32' : 'pb-12'}`}
      style={{
        backgroundColor: theme.pageBg,
        backgroundImage: theme.pageAmbient,
        color: theme.textPrimary,
      }}
    >
      <main className="mx-auto w-full max-w-[460px] animate-fade-up">
        {/* Block 1: Editorial Hero Card */}
        <header
          className="mb-4 overflow-hidden rounded-[28px] border"
          style={{
            backgroundColor: theme.cardBg,
            borderColor: theme.border,
            boxShadow: theme.shadowCard,
          }}
        >
          {/* Cover Banner */}
          <div
            className="relative h-44 w-full overflow-hidden sm:h-48"
            style={{ background: theme.heroGradient }}
          >
            {business.coverUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={business.coverUrl}
                  alt={`Suasana ${business.name}`}
                  className="h-full w-full object-cover object-center"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(12,11,10,0.34) 0%, rgba(12,11,10,0.06) 45%, rgba(12,11,10,0.42) 100%)',
                  }}
                />
              </>
            ) : (
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  background:
                    'radial-gradient(circle at 20% 20%, rgba(255,255,255,0.45), transparent 55%)',
                }}
              />
            )}

            {/* Floating Utility Pills */}
            <div className="absolute right-3.5 top-3.5 flex items-center gap-1.5">
              <Link
                href={qrHref}
                aria-label="Lihat dan unduh kartu QR"
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-3 text-[12px] font-medium text-white backdrop-blur-md transition-colors hover:bg-black/50"
              >
                <QrCode className="h-3.5 w-3.5" />
                <span>QR</span>
              </Link>
              <button
                type="button"
                onClick={handleShare}
                aria-label="Bagikan halaman"
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-3 text-[12px] font-medium text-white backdrop-blur-md transition-colors hover:bg-black/50"
              >
                {shared ? (
                  <Check className="h-3.5 w-3.5 text-emerald-300" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" />
                )}
                <span>{shared ? 'Tersalin' : 'Bagikan'}</span>
              </button>
            </div>
          </div>

          {/* Profile Identity Body */}
          <div className="relative px-5 pb-5 pt-0 text-center sm:px-6 sm:pb-6">
            {/* Overlapping Framed Avatar / Monogram */}
            <div className="-mt-10 mb-3.5 flex justify-center">
              {business.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={business.logoUrl}
                  alt={business.name}
                  className="h-[78px] w-[78px] rounded-[20px] object-cover shadow-md"
                  style={{
                    boxShadow: `0 0 0 4px ${theme.cardBg}, 0 8px 20px -6px rgba(0,0,0,0.28)`,
                  }}
                />
              ) : (
                <div
                  className="flex h-[78px] w-[78px] items-center justify-center rounded-[20px] font-serif text-[28px] font-semibold tracking-tight"
                  style={{
                    backgroundColor: theme.accent,
                    color: theme.accentText,
                    boxShadow: `0 0 0 4px ${theme.cardBg}, 0 8px 20px -6px rgba(0,0,0,0.28)`,
                  }}
                >
                  {getInitials(business.name, business.initials)}
                </div>
              )}
            </div>

            <p
              className="text-[11px] font-semibold uppercase tracking-[0.16em]"
              style={{ color: theme.accentReadable }}
            >
              {business.category}
            </p>

            <h1 className="mt-1.5 font-serif text-[29px] font-semibold leading-[1.12] tracking-[-0.02em] sm:text-[32px]">
              {business.name}
            </h1>

            {business.tagline && (
              <p
                className="mx-auto mt-2.5 max-w-[350px] text-[14.5px] leading-[1.6]"
                style={{ color: theme.textSecondary }}
              >
                {business.tagline}
              </p>
            )}

            {/* Quiet Editorial Highlights Strip */}
            {business.highlights && business.highlights.length > 0 && (
              <div
                className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 border-t pt-3.5 text-[12px] font-medium"
                style={{ borderColor: theme.border, color: theme.textMuted }}
              >
                {business.highlights.map((item, idx) => (
                  <span key={item} className="inline-flex items-center gap-2.5">
                    {idx > 0 && (
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 rounded-full opacity-50"
                        style={{ backgroundColor: theme.textMuted }}
                      />
                    )}
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            )}

            {/* Live Open/Closed Pill + Expandable Weekly Hours */}
            {business.hours && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => business.hours?.schedule && setHoursOpen((o) => !o)}
                  disabled={!business.hours.schedule}
                  aria-expanded={hoursOpen}
                  className="mx-auto inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors disabled:cursor-default"
                  style={{
                    backgroundColor: theme.cardMutedBg,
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
                          <span aria-hidden="true" className="opacity-50">
                            ·
                          </span>
                          <span className="font-mono text-[11.5px]">{openStatus.detail}</span>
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
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${hoursOpen ? 'rotate-180' : ''}`}
                    />
                  )}
                </button>

                {hoursOpen && business.hours.schedule && (
                  <div
                    className="mt-3 rounded-2xl border p-4 text-left text-[13px]"
                    style={{ backgroundColor: theme.cardMutedBg, borderColor: theme.border }}
                  >
                    <p
                      className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.14em]"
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
                              {isToday && (
                                <span
                                  className="ml-1.5 text-[11px] font-medium"
                                  style={{ color: theme.accentReadable }}
                                >
                                  (Hari ini)
                                </span>
                              )}
                            </span>
                            <span className="font-mono text-[12px] tabular-nums">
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
          </div>
        </header>

        {/* Block 2: Primary WhatsApp CTA */}
        {primaryWaUrl && (
          <div className="mb-4">
            <a
              href={primaryWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex w-full items-center justify-between rounded-2xl px-5 py-3.5 text-[15px] font-semibold text-white transition-all hover:-translate-y-0.5 active:translate-y-0"
              style={{
                background: 'linear-gradient(180deg, #1E9E56 0%, #168044 100%)',
                boxShadow:
                  'inset 0 1px 0 rgba(255,255,255,0.22), 0 8px 20px -6px rgba(22, 128, 68, 0.45)',
              }}
            >
              <span className="flex items-center gap-2.5">
                <WhatsAppIcon className="h-5 w-5 shrink-0" />
                <span>{business.whatsapp?.label || 'Hubungi via WhatsApp'}</span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 opacity-80 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>
        )}

        {/* Block 3: Tactile Segmented Tab Switcher */}
        {hasCatalog && (
          <div
            role="tablist"
            aria-label="Konten bisnis"
            className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl border p-1.5"
            style={{
              backgroundColor: theme.cardMutedBg,
              borderColor: theme.border,
            }}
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
                  className="inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-[14px] font-semibold transition-all"
                  style={
                    active
                      ? {
                          backgroundColor: theme.accent,
                          color: theme.accentText,
                          boxShadow: '0 2px 8px -2px rgba(0,0,0,0.22)',
                        }
                      : { color: theme.textSecondary }
                  }
                >
                  <span>{tab.label}</span>
                  {tab.id === 'catalog' && totalQty > 0 && (
                    <span
                      className="inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums"
                      style={
                        active
                          ? { backgroundColor: `${theme.accentText}26`, color: theme.accentText }
                          : { backgroundColor: theme.accentSoft, color: theme.accentReadable }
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
                className="group flex items-center gap-3.5 rounded-2xl border p-3.5 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.border,
                  boxShadow: theme.shadowCard,
                }}
              >
                <PlatformBadge kind={item.kind} isDark={theme.isDark} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[14.5px] font-semibold tracking-[-0.01em]">
                      {item.label}
                    </span>
                    {item.badge && (
                      <span
                        className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide"
                        style={{ backgroundColor: theme.accentSoft, color: theme.accentReadable }}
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
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors"
                  style={{ backgroundColor: theme.cardMutedBg, color: theme.textMuted }}
                >
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </a>
            ))}
          </section>
        )}

        {/* Tab Panel B: Editorial Digital Menu / Catalog */}
        {activeTab === 'catalog' && business.catalog && (
          <section aria-label={business.catalog.tabLabel || 'Menu'} className="space-y-4">
            {/* Category filter pills */}
            {categoryNames.length > 2 && (
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                {categoryNames.map((cat) => {
                  const selected = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className="shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-all"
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

            {/* Editorial Menu Sheet Cards */}
            <div className="space-y-4">
              {visibleCategories.map((cat) => (
                <div
                  key={cat.name}
                  className="overflow-hidden rounded-[24px] border"
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.border,
                    boxShadow: theme.shadowCard,
                  }}
                >
                  <div
                    className="flex items-baseline justify-between border-b px-5 py-3.5"
                    style={{ borderColor: theme.border, backgroundColor: theme.cardMutedBg }}
                  >
                    <h2 className="font-serif text-[18px] font-semibold tracking-[-0.01em]">
                      {cat.name}
                    </h2>
                    <span
                      className="font-mono text-[11px] uppercase tracking-wider"
                      style={{ color: theme.textMuted }}
                    >
                      {String(cat.items.length).padStart(2, '0')} item
                    </span>
                  </div>

                  <ul className="divide-y" style={{ borderColor: theme.border }}>
                    {cat.items.map((item) => {
                      const key = itemKey(cat.name, item.name);
                      const qty = cart[key] || 0;
                      const selectable = canOrderCatalog && !item.soldOut;

                      return (
                        <li
                          key={item.name}
                          className={`relative flex items-start justify-between gap-3.5 px-5 py-4 transition-colors ${item.soldOut ? 'opacity-50' : ''}`}
                          style={{
                            borderColor: theme.border,
                            backgroundColor: qty > 0 ? theme.accentSoft : undefined,
                          }}
                        >
                          {qty > 0 && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-y-2.5 left-0 w-[3px] rounded-r-full"
                              style={{ backgroundColor: theme.accentReadable }}
                            />
                          )}

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-[14.5px] font-semibold leading-snug tracking-[-0.01em]">
                                {item.name}
                              </p>
                              {item.soldOut ? (
                                <span
                                  className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                                  style={{ backgroundColor: theme.cardMutedBg, color: theme.textMuted }}
                                >
                                  Habis
                                </span>
                              ) : item.badge ? (
                                <span
                                  className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                                  style={{
                                    backgroundColor: theme.accentSoft,
                                    color: theme.accentReadable,
                                  }}
                                >
                                  {item.badge}
                                </span>
                              ) : null}
                            </div>
                            {item.desc && (
                              <p
                                className="mt-1 text-[12.5px] leading-[1.5]"
                                style={{ color: theme.textMuted }}
                              >
                                {item.desc}
                              </p>
                            )}
                          </div>

                          <div className="flex shrink-0 flex-col items-end gap-2">
                            <span className="font-mono text-[13.5px] font-semibold tabular-nums">
                              {formatRupiah(item.price)}
                            </span>
                            {selectable &&
                              (qty > 0 ? (
                                <div
                                  className="inline-flex items-center gap-1 rounded-xl border p-0.5"
                                  style={{
                                    borderColor: theme.accentReadable,
                                    backgroundColor: theme.cardBg,
                                  }}
                                >
                                  <button
                                    type="button"
                                    onClick={() => adjustQty(key, -1)}
                                    aria-label={`Kurangi ${item.name}`}
                                    className="flex h-6 w-6 items-center justify-center rounded-lg transition-opacity hover:opacity-80"
                                    style={{ color: theme.accentReadable }}
                                  >
                                    <Minus className="h-3.5 w-3.5" />
                                  </button>
                                  <span className="min-w-[20px] text-center font-mono text-[12.5px] font-bold tabular-nums">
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
                                    borderColor: theme.borderStrong,
                                    backgroundColor: theme.cardMutedBg,
                                    color: theme.textPrimary,
                                  }}
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                  <span>Tambah</span>
                                </button>
                              ))}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>

            {business.catalog.note && (
              <p
                className="px-2 text-center font-serif text-[13px] italic leading-[1.55]"
                style={{ color: theme.textMuted }}
              >
                {business.catalog.note}
              </p>
            )}
          </section>
        )}

        {/* Block 4: Location & Google Maps Card */}
        {business.location && (
          <section
            aria-label="Lokasi"
            className="mt-5 overflow-hidden rounded-[24px] border p-5"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.border,
              boxShadow: theme.shadowCard,
            }}
          >
            <div className="flex items-start gap-3.5">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
                style={{ backgroundColor: theme.accentSoft, color: theme.accentReadable }}
              >
                <MapPin className="h-[19px] w-[19px]" />
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.16em]"
                  style={{ color: theme.accentReadable }}
                >
                  Temukan Kami
                </p>
                <p className="mt-1 text-[15px] font-semibold leading-snug">
                  {business.location.address}
                </p>
                {business.location.area && (
                  <p className="mt-0.5 text-[13px]" style={{ color: theme.textSecondary }}>
                    {business.location.area}
                  </p>
                )}
                {business.location.note && (
                  <p
                    className="mt-1.5 text-[12.5px] italic"
                    style={{ color: theme.textMuted }}
                  >
                    {business.location.note}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 flex gap-2">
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
                {copiedAddress ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span>{copiedAddress ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>
          </section>
        )}

        {/* Block 5: Subtle Editorial Colophon */}
        {!business.hideBranding && (
          <footer className="mt-8 pb-4 text-center">
            <a
              href={`https://rakit.works?ref=bio-${business.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-opacity hover:opacity-85"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.border,
                color: theme.textMuted,
              }}
            >
              <span>Dirakit oleh</span>
              <span style={{ color: theme.textPrimary }} className="font-serif font-semibold">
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
              className="fixed inset-0 z-40 flex items-end justify-center bg-black/55 p-4 backdrop-blur-sm sm:items-center"
              onClick={() => setCartOpen(false)}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Ringkasan pesanan"
                className="w-full max-w-[460px] overflow-hidden rounded-[28px] border"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.border,
                  boxShadow: theme.shadowFloat,
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div
                  className="flex items-center justify-between border-b px-5 py-4"
                  style={{ borderColor: theme.border }}
                >
                  <div>
                    <h2 className="font-serif text-[20px] font-semibold">Ringkasan Pilihan</h2>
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
                      <span>Hapus</span>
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

                <ul
                  className="max-h-[260px] divide-y overflow-y-auto px-5"
                  style={{ borderColor: theme.border }}
                >
                  {selectedItems.map((it) => (
                    <li
                      key={it.key}
                      className="flex items-center justify-between gap-3 py-3"
                      style={{ borderColor: theme.border }}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-semibold">{it.name}</p>
                        <p
                          className="font-mono text-[12px] tabular-nums"
                          style={{ color: theme.textMuted }}
                        >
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
                        <span className="min-w-[20px] text-center font-mono text-[12.5px] font-bold tabular-nums">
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

                  <div className="flex items-baseline justify-between text-[14.5px]">
                    <span style={{ color: theme.textSecondary }}>Estimasi total</span>
                    <span className="font-serif text-[20px] font-semibold tabular-nums">
                      {formatRupiah(totalPrice)}
                    </span>
                  </div>

                  <a
                    href={orderWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-[14.5px] font-semibold text-white transition-opacity hover:opacity-95"
                    style={{
                      background: 'linear-gradient(180deg, #1E9E56 0%, #168044 100%)',
                    }}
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
              className="mx-auto flex w-full max-w-[460px] items-center gap-2 rounded-2xl border p-2 backdrop-blur-md"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.borderStrong,
                boxShadow: theme.shadowFloat,
              }}
            >
              <button
                type="button"
                onClick={() => setCartOpen((o) => !o)}
                className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left transition-opacity hover:opacity-85"
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: theme.accentSoft, color: theme.accentReadable }}
                >
                  <ShoppingBag className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[12px] font-medium" style={{ color: theme.textMuted }}>
                    {totalQty} item dipilih · Lihat
                  </p>
                  <p className="truncate font-serif text-[16px] font-semibold tabular-nums">
                    {formatRupiah(totalPrice)}
                  </p>
                </div>
              </button>

              <a
                href={orderWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-[13.5px] font-semibold text-white transition-opacity hover:opacity-95"
                style={{
                  background: 'linear-gradient(180deg, #1E9E56 0%, #168044 100%)',
                }}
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
