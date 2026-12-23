import Link from "next/link";
import { Locale } from "@/lib/i18n";

type TemplateItem = {
  name: string;
  description: string;
  format: string;
  note?: string;
};

export default function TemplatesContent({ locale }: { locale: Locale }) {
  const vi = locale === "vi";

  const templates: TemplateItem[] = vi
    ? [
        {
          name: "Mẫu bài báo khoa học",
          description:
            "Bố cục trình bày bài báo, tiêu đề, tóm tắt, từ khóa, tài liệu tham khảo.",
          format: "DOCX",
          note: "Sắp cập nhật",
        },
        {
          name: "Mẫu bản cam đoan của tác giả",
          description:
            "Xác nhận tính nguyên bản, quyền tác giả và cam kết đạo đức xuất bản.",
          format: "DOCX",
          note: "Sắp cập nhật",
        },
        {
          name: "Mẫu phiếu phản biện",
          description:
            "Phiếu nhận xét, đánh giá và khuyến nghị của phản biện cho bản thảo.",
          format: "DOCX",
          note: "Sắp cập nhật",
        },
      ]
    : [
        {
          name: "Research article template",
          description:
            "Manuscript layout for title, abstract, keywords, and references.",
          format: "DOCX",
          note: "Coming soon",
        },
        {
          name: "Author declaration form",
          description:
            "Confirmation of originality, authorship, and publication ethics.",
          format: "DOCX",
          note: "Coming soon",
        },
        {
          name: "Peer review form",
          description:
            "Reviewer comments, evaluation, and recommendation for a manuscript.",
          format: "DOCX",
          note: "Coming soon",
        },
      ];

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <nav className="mb-6" aria-label={vi ? "Đường dẫn" : "Breadcrumb"}>
        <ol className="flex items-center gap-2 text-sm text-gray-500">
          <li>
            <Link href={`/${locale}`} className="hover:text-[#205778]">
              {vi ? "Trang chủ" : "Home"}
            </Link>
          </li>
          <li className="text-gray-300">/</li>
          <li className="font-medium text-gray-900">
            {vi ? "Biểu mẫu" : "Templates"}
          </li>
        </ol>
      </nav>

      <header className="mb-8 border-b border-[#E2E2E2] pb-6">
        <h1 className="mb-3 text-3xl font-bold text-[#205778] lg:text-4xl">
          {vi ? "Biểu mẫu" : "Templates"}
        </h1>
        <p className="max-w-3xl text-lg text-gray-600">
          {vi
            ? "Tải các biểu mẫu và tệp mẫu dành cho tác giả, phản biện khi tham gia gửi và đánh giá bài báo."
            : "Download templates and forms for authors and reviewers participating in submission and review."}
        </p>
      </header>

      <section aria-labelledby="template-list-heading">
        <h2 id="template-list-heading" className="sr-only">
          {vi ? "Danh sách biểu mẫu" : "Template list"}
        </h2>
        <div className="grid gap-4">
          {templates.map((item) => (
            <article
              key={item.name}
              className="flex flex-col gap-4 rounded-lg border border-[#E2E2E2] bg-white p-5 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {item.name}
                  </h3>
                  <span className="inline-flex items-center rounded-full border border-[#D7E3EC] bg-[#F3F8FB] px-2.5 py-0.5 text-xs font-semibold text-[#205778]">
                    {item.format}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {item.description}
                </p>
              </div>

              <div className="shrink-0">
                <span
                  aria-label={
                    vi
                      ? `${item.name}: ${item.note}`
                      : `${item.name}: ${item.note}`
                  }
                  className="inline-flex min-h-11 items-center justify-center rounded-md border border-[#D5D5D5] bg-gray-50 px-4 text-sm font-medium text-gray-500"
                >
                  {item.note}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-lg border border-[#E2E2E2] bg-[#FBFBFB] p-5">
        <h2 className="text-base font-semibold text-gray-900">
          {vi ? "Cần hỗ trợ thêm?" : "Need more help?"}
        </h2>
        <p className="mt-2 text-sm leading-6 text-gray-600">
          {vi
            ? "Xem hướng dẫn dành cho tác giả hoặc liên hệ tòa soạn để được hỗ trợ về biểu mẫu và quy trình gửi bài."
            : "See the author guidelines or contact the editorial office for help with templates and the submission process."}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href={`/${locale}/author-guidelines`}
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#205778] px-5 text-sm font-semibold text-white hover:bg-[#163B54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#205778]"
          >
            {vi ? "Hướng dẫn tác giả" : "Author guidelines"}
          </Link>
          <Link
            href={`/${locale}/contact`}
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-[#205778] px-5 text-sm font-semibold text-[#205778] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#205778]"
          >
            {vi ? "Liên hệ" : "Contact"}
          </Link>
        </div>
      </section>
    </div>
  );
}
