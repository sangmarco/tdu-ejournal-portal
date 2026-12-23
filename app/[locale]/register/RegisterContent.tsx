import Link from "next/link";
import { Locale } from "@/lib/i18n";

export default function RegisterContent({ locale }: { locale: Locale }) {
  const vi = locale === "vi";

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <nav className="mb-6" aria-label={vi ? "Đường dẫn" : "Breadcrumb"}>
        <ol className="flex items-center gap-2 text-sm text-gray-500">
          <li>
            <Link href={`/${locale}`} className="hover:text-[#205778]">
              {vi ? "Trang chủ" : "Home"}
            </Link>
          </li>
          <li className="text-gray-300">/</li>
          <li className="font-medium text-gray-900">
            {vi ? "Đăng ký" : "Register"}
          </li>
        </ol>
      </nav>

      <header className="mb-8 border-b pb-6">
        <h1 className="mb-3 text-3xl font-bold text-[#205778] lg:text-4xl">
          {vi ? "Đăng ký" : "Register"}
        </h1>
        <p className="text-lg text-gray-600">
          {vi
            ? "Đăng ký tài khoản trên Cổng tạp chí khoa học TDU."
            : "Register for an account on the TDU eJournal Portal."}
        </p>
      </header>

      <section className="rounded-lg border border-[#E2E2E2] bg-white p-8 text-center">
        <p className="text-base font-medium text-gray-700">
          {vi
            ? "Tính năng này đang phát triển."
            : "This feature is under development."}
        </p>
        <p className="mt-2 text-sm text-gray-500">
          {vi ? "Vui lòng quay lại sau." : "Please check back later."}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={`/${locale}`}
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#205778] px-5 text-sm font-semibold text-white hover:bg-[#163B54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#205778]"
          >
            {vi ? "Về trang chủ" : "Back to home"}
          </Link>
          <Link
            href={`/${locale}/login`}
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-[#205778] px-5 text-sm font-semibold text-[#205778] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#205778]"
          >
            {vi ? "Đăng nhập" : "Sign in"}
          </Link>
        </div>
      </section>
    </div>
  );
}
