import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllSlugs, getBusiness } from '@/data';
import QrCardPage from '@/components/QrCardPage';

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const business = getBusiness(slug);
  if (!business) return { title: 'Halaman tidak ditemukan' };

  return {
    title: `Kartu QR · ${business.name}`,
    description: `Scan QR untuk membuka halaman profil & menu ${business.name}.`,
  };
}

export default async function BusinessQrPage({ params }: { params: Params }) {
  const { slug } = await params;
  const business = getBusiness(slug);
  if (!business) notFound();

  return <QrCardPage business={business} />;
}
