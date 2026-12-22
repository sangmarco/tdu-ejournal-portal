import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Locale, locales } from "@/lib/i18n";
import RegisterContent from "./RegisterContent";

interface RegisterPageProps {
  params: Promise<{ locale: Locale }>;
}

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: RegisterPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!locales.includes(locale)) notFound();
  const vi = locale === "vi";
  return {
    title: vi ? "Đăng ký" : "Register",
    description: vi
      ? "Đăng ký tài khoản trên Cổng tạp chí khoa học TDU."
      : "Register for an account on the TDU eJournal Portal.",
  };
}

export default async function RegisterPage({ params }: RegisterPageProps) {
  const { locale } = await params;
  if (!locales.includes(locale)) notFound();
  return <RegisterContent locale={locale} />;
}
