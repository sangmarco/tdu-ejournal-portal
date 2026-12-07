import { notFound } from 'next/navigation';
import { Locale, locales } from '@/lib/i18n';
import { informationFor } from '@/lib/publicInformation';
import { PublicInformation } from '@/components/ui/PublicInformation';

type Props = { params: Promise<{ locale: Locale }> };
export function generateStaticParams() { return locales.map(locale => ({ locale })); }
export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!locales.includes(locale)) notFound();
  return informationFor('author-guidelines', locale);
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!locales.includes(locale)) notFound();
  return <PublicInformation locale={locale} kind="author-guidelines" />;
}
