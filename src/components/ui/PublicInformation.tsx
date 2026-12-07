import Link from 'next/link';
import type { Locale } from '@/lib/i18n';
import { informationFor, type PublicInformationKind } from '@/lib/publicInformation';

export function PublicInformation({ locale, kind }: { locale: Locale; kind: PublicInformationKind }) {
  const { title, description } = informationFor(kind, locale);
  return <div className="container mx-auto max-w-3xl px-4 py-8">
    <h1 className="mb-4 text-3xl font-bold text-[#205778]">{title}</h1>
    <p className="mb-6 leading-relaxed text-slate-700">{description}</p>
    <Link href={`/${locale}/journals`} className="font-medium text-[#205778] underline">
      {locale === 'vi' ? 'Tra cứu danh mục tạp chí' : 'Browse journal directory'}
    </Link>
  </div>;
}
