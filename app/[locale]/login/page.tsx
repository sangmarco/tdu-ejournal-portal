import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Locale, locales } from "@/lib/i18n";
import LoginContent from "./LoginContent";

interface LoginPageProps {
  params: Promise<{ locale: Locale }>;
}

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LoginPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!locales.includes(locale)) notFound();
  const vi = locale === "vi";
  return {
    title: vi ? "Đăng nhập" : "Sign in",
    description: vi
      ? "Đăng nhập vào Cổng tạp chí khoa học TDU."
      : "Sign in to the TDU eJournal Portal.",
  };
}

export default async function LoginPage({ params }: LoginPageProps) {
  const { locale } = await params;
  if (!locales.includes(locale)) notFound();
  return <LoginContent locale={locale} />;
}
