import Link from "next/link";
import { Locale } from "@/lib/i18n";

type Field = { path: string; name: string };

export default function NotFoundContent({
  locale,
  fields,
}: {
  locale: Locale;
  fields: Field[];
}) {
  const vi = locale === "vi";

  return (
    <div className="container mx-auto max-w-3xl px-4 py-16">
      <div className="px-2 py-8 text-center sm:px-6 sm:py-10">
        <h1 className="text-5xl font-bold tracking-tight text-[#1B6392]">
          404
        </h1>
        <p className="mt-4 text-2xl font-bold text-[#555] sm:text-3xl">
          {vi ? "Không tìm thấy trang" : "Page not found"}
        </p>
        <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-[#666]">
          {vi
            ? "Trang bạn yêu cầu không tồn tại hoặc đã được thay đổi đường dẫn."
            : "The page you requested does not exist or the link has changed."}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={`/${locale}`}
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#1B6392] px-5 text-sm font-semibold text-white hover:bg-[#164F75] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6392]"
          >
            {vi ? "Về trang chủ" : "Back to home"}
          </Link>
          <Link
            href={`/${locale}/search`}
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-[#1B6392] px-5 text-sm font-semibold text-[#1B6392] hover:bg-[#F3F8FB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6392]"
          >
            {vi ? "Tìm bài báo" : "Search articles"}
          </Link>
        </div>

        <div className="mt-10 border-t border-[#E2E2E2] pt-6">
          <h2 className="text-base font-semibold text-[#555]">
            {vi ? "Gợi ý xem theo các lĩnh vực" : "Browse by field"}
          </h2>
          {fields.length > 0 ? (
            <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2">
              {fields.map((field) => (
                <Link
                  key={field.path}
                  href={`/${locale}/search?journal=${encodeURIComponent(field.path)}`}
                  className="text-sm font-medium text-[#1B6392] underline underline-offset-4 hover:text-[#164F75] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6392]"
                >
                  {field.name}
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#777]">
              {vi
                ? "Chưa có dữ liệu lĩnh vực công khai."
                : "No public field data available."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
