import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Locale, locales } from "@/lib/i18n";
import { journals } from "@/lib/ojs/multiJournal";
import NotFoundContent from "./NotFoundContent";

interface NotFoundPageProps {
  params: Promise<{ locale: Locale }>;
}

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: NotFoundPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!locales.includes(locale)) notFound();
  const vi = locale === "vi";
  return {
    title: vi ? "Không tìm thấy trang" : "Page not found",
    description: vi
      ? "Trang bạn yêu cầu không tồn tại."
      : "The page you requested could not be found.",
  };
}

export default async function NotFoundPage({ params }: NotFoundPageProps) {
  const { locale } = await params;
  if (!locales.includes(locale)) notFound();
  const directory = await journals(locale).catch(() => []);
  return <NotFoundContent locale={locale} fields={directory} />;
}
