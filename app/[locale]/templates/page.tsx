import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Locale, locales } from "@/lib/i18n";
import TemplatesContent from "./TemplatesContent";

interface TemplatesPageProps {
  params: Promise<{ locale: Locale }>;
}

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: TemplatesPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!locales.includes(locale)) notFound();
  const vi = locale === "vi";
  return {
    title: vi ? "Biểu mẫu" : "Templates",
    description: vi
      ? "Tải các biểu mẫu và tệp mẫu dành cho tác giả của Tạp chí khoa học Đại học Thành Đông."
      : "Download templates and sample files for authors of Thanh Dong University Scientific Journal.",
  };
}

export default async function TemplatesPage({ params }: TemplatesPageProps) {
  const { locale } = await params;
  if (!locales.includes(locale)) notFound();
  return <TemplatesContent locale={locale} />;
}
