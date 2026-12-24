import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Locale, locales } from "@/lib/i18n";
import { DevelopmentNoticeButton } from "./DevelopmentNoticeButton";

interface SubmissionsPageProps {
  params: Promise<{ locale: Locale }>;
}

const content = {
  vi: {
    title: "Nộp bài",
    description:
      "Quy trình gửi và xử lý bản thảo trên hệ thống tạp chí khoa học.",
    home: "Trang chủ",
    heading: "Quy trình nộp bài",
    intro:
      "Theo dõi năm giai đoạn từ chuẩn bị bản thảo đến xuất bản. Trước khi bắt đầu, tác giả nên đọc hướng dẫn và hoàn thiện đầy đủ hồ sơ.",
    steps: [
      {
        icon: "📝",
        title: "Chuẩn bị bản thảo",
        description:
          "Chọn đúng tạp chí, chuyên mục và định dạng bài theo hướng dẫn.",
      },
      {
        icon: "👥",
        title: "Khai báo tác giả",
        description:
          "Cung cấp đầy đủ tác giả, cơ quan, email và người liên hệ.",
      },
      {
        icon: "🔍",
        title: "Sàng lọc & phản biện",
        description: "Tòa soạn kiểm tra hồ sơ và tổ chức phản biện chuyên môn.",
      },
      {
        icon: "✍️",
        title: "Chỉnh sửa",
        description: "Phản hồi từng nhận xét và nộp bản sửa theo yêu cầu.",
      },
      {
        icon: "📚",
        title: "Biên tập & xuất bản",
        description: "Hoàn thiện hiệu đính, bản in thử và thông tin xuất bản.",
      },
    ],
    cards: [
      {
        title: "Trước khi gửi",
        items: [
          "Bài phù hợp phạm vi tạp chí",
          "Chưa xuất bản hoặc gửi đồng thời",
          "Tất cả đồng tác giả đã chấp thuận",
        ],
      },
      {
        title: "Hồ sơ cần chuẩn bị",
        items: [
          "Bản thảo đúng mẫu và có thể biên tập",
          "Metadata, tóm tắt và từ khóa đầy đủ",
          "Bảng, hình và tệp bổ sung rõ ràng",
        ],
      },
      {
        title: "Liêm chính học thuật",
        items: [
          "Khai báo tài trợ và xung đột lợi ích",
          "Tuân thủ đạo đức nghiên cứu",
          "Trích dẫn và quyền sử dụng hợp lệ",
        ],
      },
    ],
    checklistTitle: "Kiểm tra nhanh trước khi nộp",
    checklist: [
      "Đã đọc hướng dẫn tác giả",
      "Đã chuẩn bị bản ẩn danh nếu được yêu cầu",
      "Đã kiểm tra thông tin tất cả tác giả",
      "Đã đối chiếu trích dẫn và tài liệu tham khảo",
    ],
    readyTitle: "Sẵn sàng gửi bản thảo?",
    readyDescription:
      "Bạn có thể xem lại hướng dẫn tác giả hoặc chọn Nộp bài. Chức năng gửi trực tuyến hiện chưa được kích hoạt.",
    guidelines: "Hướng dẫn tác giả",
    submit: "Nộp bài",
    development: "Tính năng đang phát triển",
  },
  en: {
    title: "Submissions",
    description:
      "The manuscript submission and editorial workflow for the scientific journal system.",
    home: "Home",
    heading: "Submission process",
    intro:
      "Follow five stages from manuscript preparation to publication. Before starting, authors should read the guidelines and complete all required files and metadata.",
    steps: [
      {
        icon: "📝",
        title: "Prepare the manuscript",
        description:
          "Select the correct journal, section, and required format.",
      },
      {
        icon: "👥",
        title: "Enter author details",
        description:
          "Provide complete author, affiliation, email, and corresponding-author data.",
      },
      {
        icon: "🔍",
        title: "Screening & review",
        description:
          "The editorial office checks the submission and arranges expert review.",
      },
      {
        icon: "✍️",
        title: "Revision",
        description:
          "Address every comment and submit the requested revision files.",
      },
      {
        icon: "📚",
        title: "Editing & publication",
        description:
          "Complete copyediting, proof review, and publication details.",
      },
    ],
    cards: [
      {
        title: "Before submission",
        items: [
          "The article fits the journal scope",
          "It is not published or submitted elsewhere",
          "Every co-author has approved submission",
        ],
      },
      {
        title: "Files and metadata",
        items: [
          "An editable, correctly formatted manuscript",
          "Complete metadata, abstract, and keywords",
          "Clearly named tables, figures, and supplements",
        ],
      },
      {
        title: "Research integrity",
        items: [
          "Funding and conflicts are declared",
          "Research ethics requirements are met",
          "Citations and permissions are valid",
        ],
      },
    ],
    checklistTitle: "Final pre-submission check",
    checklist: [
      "Author guidelines have been reviewed",
      "A blinded copy is ready if required",
      "All author details have been verified",
      "Citations match the reference list",
    ],
    readyTitle: "Ready to submit?",
    readyDescription:
      "Review the author guidelines or choose Submit manuscript. Online submission is not enabled yet.",
    guidelines: "Author guidelines",
    submit: "Submit manuscript",
    development: "This feature is under development",
  },
} as const;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: SubmissionsPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!locales.includes(locale)) notFound();
  return {
    title: content[locale].title,
    description: content[locale].description,
  };
}

export default async function SubmissionsPage({
  params,
}: SubmissionsPageProps) {
  const { locale } = await params;
  if (!locales.includes(locale)) notFound();
  const page = content[locale];

  return (
    <div className="bg-[#FBFBFB] py-8 text-[#45505C] sm:py-10">
      <div className="mx-auto w-full max-w-[1500px] px-4 sm:px-6 lg:px-10">
        <nav
          aria-label={locale === "vi" ? "Đường dẫn" : "Breadcrumb"}
          className="mb-10 flex items-center gap-2 text-sm"
        >
          <Link
            href={`/${locale}`}
            className="hover:text-[#155EEF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
          >
            {page.home}
          </Link>
          <span aria-hidden="true" className="text-[#B7C0CC]">
            /
          </span>
          <span aria-current="page" className="font-medium text-[#1D2939]">
            {page.title}
          </span>
        </nav>

        <header className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-bold text-[#1B6392] sm:text-4xl">
            {page.heading}
          </h1>
          <p className="mt-4 text-base leading-7 text-[#667085] sm:text-lg">
            {page.intro}
          </p>
        </header>

        <ol className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-5">
          {page.steps.map((step, index) => (
            <li
              key={step.title}
              className="relative min-w-0 rounded-xl border border-[#E4E7EC] bg-white px-5 pb-6 pt-9 shadow-sm"
            >
              <div
                aria-hidden="true"
                className="absolute -top-5 left-6 flex size-12 items-center justify-center rounded-full bg-[#E3EEFF] text-2xl"
              >
                {step.icon}
              </div>
              <p className="text-2xl font-bold text-[#155EEF]">{index + 1}</p>
              <h2 className="mt-2 text-lg font-bold text-[#1D2939]">
                {step.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#667085]">
                {step.description}
              </p>
              {index < page.steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-7 top-1/2 hidden h-px w-7 bg-[#D0D5DD] lg:block"
                />
              )}
            </li>
          ))}
        </ol>

        <section
          aria-label={
            locale === "vi" ? "Yêu cầu nộp bài" : "Submission requirements"
          }
          className="mx-auto mt-16 grid max-w-6xl gap-6 md:grid-cols-3"
        >
          {page.cards.map((card) => (
            <article
              key={card.title}
              className="rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-sm"
            >
              <h2 className="text-lg font-bold text-[#1B6392]">{card.title}</h2>
              <ul className="mt-4 space-y-3">
                {card.items.map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-6">
                    <span
                      aria-hidden="true"
                      className="font-bold text-[#12B76A]"
                    >
                      ✓
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section className="mx-auto mt-12 max-w-4xl rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-center text-2xl font-bold text-[#1B6392]">
            {page.checklistTitle}
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {page.checklist.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 rounded-lg bg-[#F8FAFC] p-4 text-sm leading-6"
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border border-[#98A2B3] bg-white text-xs text-[#155EEF]"
                >
                  ✓
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto mt-14 max-w-3xl text-center">
          <h2 className="text-2xl font-bold text-[#1D2939]">
            {page.readyTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl leading-7 text-[#667085]">
            {page.readyDescription}
          </p>
          <div className="mt-7 flex flex-wrap items-start justify-center gap-4">
            <Link
              href={`/${locale}/author-guidelines`}
              className="inline-flex min-h-12 items-center justify-center rounded-md border border-[#98A2B3] bg-white px-6 font-semibold text-[#344054] hover:border-[#155EEF] hover:text-[#155EEF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
            >
              {page.guidelines}
            </Link>
            <DevelopmentNoticeButton
              label={page.submit}
              message={page.development}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
