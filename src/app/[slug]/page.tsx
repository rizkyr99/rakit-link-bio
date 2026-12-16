import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllSlugs, getBusiness } from '@/data';
import BioPage from '@/components/BioPage';

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const business = getBusiness(slug);
  if (!business) return { title: 'Halaman tidak ditemukan' };

  return {
    title: `${business.name} · ${business.category}`,
    description: business.tagline,
    openGraph: {
      title: business.name,
      description: business.tagline,
      url: `/${business.slug}`,
      type: 'website',
      locale: 'id_ID',
    },
    twitter: {
      card: 'summary',
      title: business.name,
      description: business.tagline,
    },
  };
}

export default async function BusinessSlugPage({ params }: { params: Params }) {
  const { slug } = await params;
  const business = getBusiness(slug);
  if (!business) notFound();

  return <BioPage business={business} />;
}
