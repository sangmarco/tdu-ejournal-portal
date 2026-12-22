/* eslint-disable @next/next/no-img-element */
import Image from "next/image";
import Link from "next/link";
import { journals, journalArticles } from "@/lib/ojs/multiJournal";
import { label } from "@/lib/ojs/publicModel";

type JournalArticle = Awaited<ReturnType<typeof journalArticles>>[number];

function formatDate(value: string, locale: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function ArticleCard({
  article,
  locale,
}: {
  article: JournalArticle;
  locale: string;
}) {
  const vi = locale === "vi";
  const remoteCover = label(article.coverUrl, locale);
  const cover = remoteCover || "/images/mock-demo/demo1.png";
  const title =
    label(article.title, locale) ||
    (vi ? "Chưa có tiêu đề" : "Title unavailable");
  const sectionName = label(article.sectionName, locale);

  return (
    <article className="flex min-w-0 flex-col gap-5 rounded-[23px] border border-[#E2E2E2] bg-white p-5 sm:flex-row sm:p-6">
      <div className="flex h-44 w-32 shrink-0 items-center justify-center self-start overflow-hidden rounded-lg border border-[#E2E2E2] bg-[#FBFBFB]">
        <img
          src={cover}
          alt={
            remoteCover
              ? ""
              : vi
                ? "Ảnh bìa minh họa"
                : "Illustrative cover image"
          }
          className="h-full w-full object-contain"
          loading="lazy"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {sectionName && (
            <span className="rounded-full border border-[#1B6392] px-3 py-1 text-sm font-medium text-[#1B6392]">
              {sectionName}
            </span>
          )}
          {article.language && (
            <span className="text-sm font-medium uppercase text-[#625F5F]">
              {displayLanguage(article.language)}
            </span>
          )}
        </div>
        <h3 className="mt-4 break-words text-xl font-semibold leading-snug text-[#1B6392] [overflow-wrap:anywhere]">
          <Link
            href={`/${locale}/journals/${article.journalPath}/articles/${article.id}`}
            className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6392]"
          >
            {title}
          </Link>
        </h3>
        {article.authorsString && (
          <p className="mt-3 break-words text-sm leading-6 text-[#625F5F] [overflow-wrap:anywhere]">
            {article.authorsString}
          </p>
        )}
        <p className="mt-3 text-sm text-[#625F5F]">
          <Link
            href={`/${locale}/journals/${article.journalPath}`}
            className="font-medium text-[#1B6392] underline decoration-transparent underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6392]"
          >
            {article.journalPath}
          </Link>
          <span aria-hidden="true"> · </span>
          <time dateTime={article.datePublished}>
            {formatDate(article.datePublished, locale)}
          </time>
        </p>
        <Link
          href={`/${locale}/journals/${article.journalPath}/articles/${article.id}`}
          className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-[#1B6392] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6392]"
        >
          {vi ? "Đọc bài viết" : "Read article"}
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="h-4 w-4"
          >
            <path
              d="M4 10h12m-5-5 5 5-5 5"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      </div>
    </article>
  );
}

type DemoArticle = {
  cover: string;
  coverAlt: { vi: string; en: string };
  category: { vi: string; en: string };
  issue: { vi: string; en: string };
  language: "EN" | "VN";
  title: string;
  authors: string;
  summaryDemo: { vi: string; en: string };
};

const demoArticles: DemoArticle[] = [
  {
    cover: "/images/mock-demo/demo1.png",
    coverAlt: {
      vi: "Bìa THYNK dùng làm ảnh minh họa, không phải ấn phẩm TDU",
      en: "THYNK cover used as an illustration, not a TDU publication",
    },
    category: {
      vi: "Lĩnh vực công nghệ thông tin",
      en: "Information technology",
    },
    issue: { vi: "Tập 206 Số 06 (2026)", en: "Vol. 206 Issue 06 (2026)" },
    language: "EN",
    title:
      "ViLLM-Eval: A Comprehensive Evaluation Suite for Vietnamese Large Language Models",
    authors: "TH Nguyen, AC Le, VC Nguyen.",
    summaryDemo: {
      vi: "Đoạn văn này chỉ minh họa vị trí và độ dài phần tóm tắt trong giao diện. Nội dung không mô tả nghiên cứu thật và không đại diện cho siêu dữ liệu TDU/OJS.",
      en: "This text only demonstrates the placement and length of an abstract in the interface. It does not describe a real study or represent TDU/OJS metadata.",
    },
  },
  {
    cover: "/images/mock-demo/demo2.jpg",
    coverAlt: {
      vi: "Bìa Tạp chí Nghiên cứu Y học dùng làm ảnh minh họa, không phải ấn phẩm TDU",
      en: "Journal of Medical Research cover used as an illustration, not a TDU publication",
    },
    category: { vi: "Lĩnh vực y tế", en: "Health sciences" },
    issue: { vi: "Tập 205 Số 08 (2026)", en: "Vol. 205 Issue 08 (2026)" },
    language: "VN",
    title: "Phân tích áp lực hô hấp trên các sai hình xương sọ mặt khác nhau",
    authors:
      "Vũ Thị Thu Trang, Vũ Đình Việt Anh, Lê Đình Tùng, Đỗ Hoàng Việt, Trần Thị Bích Hòa, Nguyễn Thanh Huyền.",
    summaryDemo: {
      vi: "Đoạn văn này chỉ minh họa vị trí và độ dài phần tóm tắt trong giao diện. Nội dung không mô tả nghiên cứu thật và không đại diện cho siêu dữ liệu TDU/OJS.",
      en: "This text only demonstrates the placement and length of an abstract in the interface. It does not describe a real study or represent TDU/OJS metadata.",
    },
  },
];

function DemoArticleCard({
  article,
  locale,
}: {
  article: DemoArticle;
  locale: string;
}) {
  const vi = locale === "vi";

  return (
    <article className="flex min-w-0 gap-4 rounded-[23px] border border-[#E2E2E2] bg-white p-4 sm:gap-5 sm:p-5">
      <div className="relative h-36 w-24 shrink-0 overflow-hidden rounded-xl border border-[#E2E2E2] bg-[#F8FAFC] sm:h-56 sm:w-36">
        <Image
          src={article.cover}
          alt={article.coverAlt[vi ? "vi" : "en"]}
          fill
          sizes="(min-width: 1280px) 144px, (min-width: 640px) 144px, 96px"
          className="object-contain"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium sm:text-sm">
          <span className="rounded-full border border-[#1B6392] px-3 py-1 text-[#1B6392]">
            {article.category[vi ? "vi" : "en"]}
          </span>
          <span className="text-[#625F5F]">
            {article.language} · {article.issue[vi ? "vi" : "en"]}
          </span>
        </div>
        <h3 className="mt-3 break-words text-base font-semibold leading-snug text-[#1B6392] sm:text-xl">
          {article.title}
        </h3>
        <p className="mt-2 text-sm leading-5 text-[#625F5F] sm:text-base">
          {vi ? "Tác giả minh họa:" : "Illustrative authors:"} {article.authors}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            disabled
            title={
              vi
                ? "Không có tệp PDF cho bài báo minh họa"
                : "No PDF is available for this illustrative article"
            }
            className="inline-flex min-h-9 cursor-not-allowed items-center rounded-md bg-[#263A9A] px-4 text-sm font-semibold text-white opacity-70"
          >
            {vi ? "Tải PDF" : "Download PDF"}
          </button>
          <button
            type="button"
            disabled
            title={
              vi
                ? "Không có dữ liệu trích dẫn cho bài báo minh họa"
                : "No citation data is available for this illustrative article"
            }
            className="inline-flex min-h-9 cursor-not-allowed items-center rounded-md border border-[#263A9A] px-4 text-sm font-semibold text-[#263A9A] opacity-70"
          >
            {vi ? "Trích dẫn" : "Cite"}
          </button>
        </div>
      </div>
    </article>
  );
}

function LanguageArticleCard({
  article,
  language,
  locale,
}: {
  article: JournalArticle;
  language: "en" | "vi";
  locale: string;
}) {
  const vi = locale === "vi";
  const title =
    label(article.title, language) ||
    (vi ? "Chưa có tiêu đề" : "Title unavailable");
  const sectionName = label(article.sectionName, language);
  const abstract = label(article.abstract, language);

  return (
    <article
      lang={language}
      className="rounded-[23px] border border-[#E2E2E2] bg-white p-5 sm:p-6"
    >
      {sectionName && (
        <p className="text-sm font-medium text-[#1B6392]">{sectionName}</p>
      )}
      <h3 className="mt-2 break-words text-xl font-semibold leading-snug text-[#1B6392] [overflow-wrap:anywhere]">
        <Link
          href={`/${locale}/journals/${article.journalPath}/articles/${article.id}`}
          className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6392]"
        >
          {title}
        </Link>
      </h3>
      {article.authorsString && (
        <p className="mt-2 break-words text-sm leading-6 text-[#625F5F] [overflow-wrap:anywhere]">
          {article.authorsString}
        </p>
      )}
      <p className="mt-2 text-sm text-[#625F5F]">
        {article.journalPath}
        <span aria-hidden="true"> · </span>
        <time dateTime={article.datePublished}>
          {formatDate(article.datePublished, locale)}
        </time>
      </p>
      <p className="mt-4 line-clamp-5 whitespace-pre-line break-words text-sm leading-6 text-[#625F5F] [overflow-wrap:anywhere]">
        {abstract ||
          (vi
            ? "Nguồn công khai hiện chưa cung cấp tóm tắt."
            : "An abstract is not currently available from the public source.")}
      </p>
      <Link
        href={`/${locale}/journals/${article.journalPath}/articles/${article.id}`}
        className="mt-4 inline-flex min-h-10 items-center rounded-md bg-[#CD0000] px-4 text-sm font-semibold text-white hover:bg-[#A90000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CD0000]"
      >
        {vi ? "Xem thêm" : "Read more"}
      </Link>
    </article>
  );
}

function DemoLanguageArticleCard({
  article,
  language,
  locale,
}: {
  article: DemoArticle;
  language: "en" | "vi";
  locale: string;
}) {
  const vi = locale === "vi";
  const languageLabel =
    language === "en"
      ? vi
        ? "Bài báo tiếng Anh"
        : "English-language article"
      : vi
        ? "Bài báo tiếng Việt"
        : "Vietnamese-language article";

  return (
    <article
      lang={language}
      className="rounded-[23px] border border-[#E2E2E2] bg-white p-5 sm:p-6"
    >
      <p className="inline-flex rounded-full border border-[#1B6392] px-3 py-1 text-xs font-semibold uppercase text-[#1B6392]">
        {languageLabel}
      </p>
      <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-[#9A3412]">
        {vi
          ? "Nội dung minh họa · Không phải dữ liệu TDU/OJS"
          : "Illustration · Not TDU/OJS publication data"}
      </p>
      <h3 className="mt-2 break-words text-xl font-semibold leading-snug text-[#1B6392] [overflow-wrap:anywhere]">
        {article.title}
      </h3>
      <p className="mt-2 break-words text-sm leading-6 text-[#625F5F] [overflow-wrap:anywhere]">
        {article.authors}
      </p>
      <p className="mt-4 line-clamp-5 text-sm leading-6 text-[#625F5F]">
        {article.summaryDemo[language]}
      </p>
      <button
        type="button"
        disabled
        title={
          vi
            ? "Bài báo minh họa không có trang chi tiết"
            : "Illustrative article has no detail page"
        }
        className="mt-4 inline-flex min-h-10 cursor-not-allowed items-center rounded-md bg-[#CD0000] px-4 text-sm font-semibold text-white opacity-70"
      >
        {vi ? "Xem thêm" : "Read more"}
      </button>
    </article>
  );
}

function LanguageArticleSection({
  language,
  articles,
  demoArticle,
  hasPublicArticles,
  locale,
}: {
  language: "en" | "vi";
  articles: JournalArticle[];
  demoArticle?: DemoArticle;
  hasPublicArticles: boolean;
  locale: string;
}) {
  const vi = locale === "vi";
  const title =
    language === "en"
      ? vi
        ? "Bài báo tiếng Anh"
        : "English-language articles"
      : vi
        ? "Bài báo tiếng Việt"
        : "Vietnamese-language articles";
  const headingId = `${language}-articles-title`;

  return (
    <section aria-labelledby={headingId} className="mt-12">
      <div className="mb-5 flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-5">
        <h2
          id={headingId}
          className="min-w-0 flex-1 text-xl font-semibold uppercase tracking-tight text-[#172B3B] sm:shrink-0 sm:flex-none sm:text-2xl"
        >
          {title}
        </h2>
        <span
          aria-hidden="true"
          className="hidden h-px min-w-5 flex-1 bg-[#9B9B9B] sm:block"
        />
        {articles.length > 0 && (
          <Link
            href={`/${locale}/search?language=${language}`}
            className="inline-flex min-h-9 shrink-0 items-center rounded-md bg-[#CD0000] px-3 text-xs font-semibold text-white hover:bg-[#A90000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CD0000] sm:text-sm"
          >
            {vi ? "Xem tất cả" : "View all"}
          </Link>
        )}
      </div>
      <div className="space-y-4">
        {articles.length > 0 ? (
          articles
            .slice(0, 3)
            .map((article) => (
              <LanguageArticleCard
                key={`${article.journalPath}:${article.id}`}
                article={article}
                language={language}
                locale={locale}
              />
            ))
        ) : !hasPublicArticles && demoArticle ? (
          <DemoLanguageArticleCard
            article={demoArticle}
            language={language}
            locale={locale}
          />
        ) : (
          <p className="rounded-xl border border-[#E2E2E2] bg-white p-5 text-sm text-[#625F5F]">
            {vi
              ? `Chưa có bài báo tiếng ${language === "en" ? "Anh" : "Việt"} trong dữ liệu công khai đã tải.`
              : `No ${language === "en" ? "English" : "Vietnamese"}-language articles in the loaded public data.`}
          </p>
        )}
      </div>
    </section>
  );
}

function NewsSection({ locale }: { locale: string }) {
  const vi = locale === "vi";
  const title = vi
    ? "KHOA CNTT CHÚC MỪNG HỘI THẢO KHOA HỌC QUỐC TẾ “TRÍ TUỆ NHÂN TẠO VÀ ỨNG DỤNG THÔNG MINH 2026” THÀNH CÔNG TỐT ĐẸP!"
    : "THE FACULTY OF IT CELEBRATES THE SUCCESS OF THE 2026 INTERNATIONAL CONFERENCE ON ARTIFICIAL INTELLIGENCE AND SMART APPLICATIONS!";

  return (
    <section aria-labelledby="news-section-title" className="mt-14">
      <div className="mb-3 flex items-center gap-3 sm:gap-4">
        <h2
          id="news-section-title"
          className="shrink-0 text-2xl font-semibold uppercase tracking-tight text-[#1B6392] sm:text-3xl"
        >
          {vi ? "Tin tức" : "News"}
        </h2>
        <span aria-hidden="true" className="h-px min-w-3 flex-1 bg-[#9B9B9B]" />
        <div aria-hidden="true" className="hidden shrink-0 gap-1 sm:flex">
          {Array.from({ length: 4 }, (_, index) => (
            <span key={index} className="h-7 w-4 rounded-md bg-[#D8D8D8]" />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <article key={index} className="min-w-0">
            <div className="relative aspect-video overflow-hidden bg-white">
              <Image
                src="/images/mock-demo/anh_tin_tuc_demo.png"
                alt={
                  vi
                    ? "Hình minh họa khuôn viên Trường Đại học Thành Đông"
                    : "Illustrative view of Thanh Dong University campus"
                }
                fill
                sizes="(min-width: 1280px) 25vw, (min-width: 640px) 45vw, 100vw"
                className="object-cover"
              />
            </div>
            <h3 className="mt-3 line-clamp-3 break-words text-xs font-semibold uppercase leading-[1.45] text-[#1B6392] sm:text-sm">
              {title}
            </h3>
          </article>
        ))}
      </div>
    </section>
  );
}

function getLanguageGroup(language: string) {
  const normalized = language.toLowerCase();
  if (normalized.startsWith("en")) return "en";
  if (normalized.startsWith("vi")) return "vi";
  return "other";
}

function displayLanguage(language: string) {
  const group = getLanguageGroup(language);
  if (group === "en") return "EN";
  if (group === "vi") return "VN";
  return language.replace("_", "-").toUpperCase();
}

export default async function PortalContent({ locale }: { locale: string }) {
  const vi = locale === "vi";
  const directory = await journals(locale);
  const articles: JournalArticle[] = [];
  const failed: string[] = [];

  for (let i = 0; i < directory.length; i += 4) {
    const group = directory.slice(i, i + 4);
    const results = await Promise.allSettled(
      group.map((j) => journalArticles(j.path)),
    );
    results.forEach((result, index) => {
      if (result.status === "fulfilled") articles.push(...result.value);
      else failed.push(group[index].name);
    });
  }
  articles.sort((a, b) => b.datePublished.localeCompare(a.datePublished));
  const englishArticles = articles.filter(
    (article) => getLanguageGroup(article.language) === "en",
  );
  const vietnameseArticles = articles.filter(
    (article) => getLanguageGroup(article.language) === "vi",
  );
  const hasPublicArticles = articles.length > 0;
  return (
    <div className="bg-[#FBFBFB] text-[#172B3B]">
      <div className="w-full overflow-hidden bg-[#E2E2E2]">
        <Image
          src="/images/banners/Banner.svg"
          alt={
            vi
              ? "Banner Tạp chí khoa học Đại học Thành Đông"
              : "Thanh Dong University Scientific Journal banner"
          }
          width={1350}
          height={491}
          sizes="100vw"
          loading="eager"
          className="block h-auto w-full"
        />
      </div>

      <div className="mx-auto w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20">
        <section aria-labelledby="portal-title" className="py-10 sm:py-14">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center lg:gap-5">
            <h1
              id="portal-title"
              className="min-w-0 text-2xl font-semibold leading-tight tracking-tight text-[#172B3B] sm:text-3xl"
            >
              {vi ? (
                <>
                  Số lượng{" "}
                  <span className="text-[#1B6392]">tạp chí khoa học - </span>{" "}
                  Đại học Thành Đông
                </>
              ) : (
                <>
                  Thanh Dong University{" "}
                  <span className="text-[#1B6392]">scientific journals</span>
                </>
              )}
            </h1>
            <span
              aria-hidden="true"
              className="hidden h-px min-w-8 flex-1 bg-[#9B9B9B] lg:block"
            />
            <span
              aria-hidden="true"
              className="hidden text-5xl font-bold leading-none text-[#D8D8D8] lg:block"
            >
              ”
            </span>
          </div>

          <div className="grid gap-1 lg:grid-cols-2">
            <div className="grid min-w-0 gap-1">
              <div className="grid grid-cols-2 border border-[#E2E2E2] bg-white">
                <article className="flex min-h-32 flex-col justify-center border-r border-[#E2E2E2] p-4 sm:min-h-48 sm:flex-row sm:items-center sm:gap-4 sm:p-6">
                  <p className="text-3xl font-semibold tracking-tight text-[#1B6392] sm:text-5xl lg:text-6xl">
                    1000
                  </p>
                  <div className="mt-1 text-sm leading-5 text-[#625F5F] sm:mt-0 sm:text-base">
                    <p>{vi ? "Bài báo" : "Articles"}</p>
                    <p className="font-semibold text-[#172B3B]">
                      {vi ? "Việt Nam" : "In Vietnamese"}
                    </p>
                  </div>
                </article>
                <article className="flex min-h-32 flex-col justify-center p-4 sm:min-h-48 sm:flex-row sm:items-center sm:gap-4 sm:p-6">
                  <p className="text-3xl font-semibold tracking-tight text-[#1B6392] sm:text-5xl lg:text-6xl">
                    600
                  </p>
                  <div className="mt-1 text-sm leading-5 text-[#625F5F] sm:mt-0 sm:text-base">
                    <p>{vi ? "Bài báo" : "Articles"}</p>
                    <p className="font-semibold text-[#172B3B]">
                      {vi ? "Quốc tế" : "International"}
                    </p>
                  </div>
                </article>
              </div>
              <div className="relative aspect-[4096/2057] w-full overflow-hidden border border-[#E2E2E2] bg-white">
                <Image
                  src="/images/banners/banner-small.jpg"
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="grid min-w-0 gap-1">
              <article className="relative flex min-h-72 min-w-0 items-center overflow-hidden border border-[#E2E2E2] bg-white p-6 sm:min-h-80 sm:p-8 lg:min-h-0">
                <Image
                  src="/images/mock-demo/nua_qua_cau.png"
                  alt=""
                  width={1920}
                  height={1080}
                  loading="lazy"
                  sizes="(min-width: 1024px) 70vw, 130vw"
                  className="pointer-events-none absolute inset-y-0 right-0 h-full w-[140%] max-w-none object-contain object-right opacity-90"
                />
                <div className="relative z-10 max-w-[72%]">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
                    <p className="text-7xl font-semibold tracking-tight text-[#1B6392] sm:text-8xl lg:text-9xl">
                      100
                    </p>
                    <div className="text-base leading-6 text-[#625F5F] sm:text-lg">
                      <p>{vi ? "Xếp hạng" : "Rank"}</p>
                      <p className="font-semibold text-[#172B3B]">
                        {vi ? "Việt Nam" : "Vietnam"}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-base leading-6 text-[#625F5F] sm:text-lg">
                    {vi ? "Về Giáo dục chất lượng" : "For Quality Education"}
                  </p>
                  <p className="font-semibold leading-6 text-[#172B3B}">
                    THE Impact Rankings – SDG 4
                  </p>
                </div>
              </article>
              <article className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-1 border border-[#E2E2E2] bg-white px-5 py-5 sm:gap-x-6 sm:px-7 xl:grid-cols-[auto_auto_minmax(0,1fr)]">
                <p className="text-5xl font-semibold tracking-tight text-[#1B6392] sm:text-6xl lg:text-7xl">
                  6.969
                </p>
                <p className="font-semibold text-[#172B3B]">
                  {vi ? "Thế Giới" : "World"}
                </p>
                <div className="col-span-2 mt-2 xl:col-span-1 xl:mt-0">
                  <p className="text-sm leading-5 text-[#625F5F] sm:text-base">
                    {vi ? "Về Giáo dục chất lượng" : "For Quality Education"}
                  </p>
                  <p className="text-sm font-semibold leading-5 text-[#172B3B] sm:text-base">
                    THE Impact Rankings – SDG 4
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section
          id="recent-articles"
          aria-labelledby="recent-articles-title"
          className="pb-16 sm:pb-20"
        >
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_366px] lg:gap-6">
            <div className="min-w-0">
              <div className="mb-6 flex items-center gap-3 sm:gap-5">
                <h2
                  id="recent-articles-title"
                  className="shrink-0 text-2xl font-semibold tracking-tight text-[#172B3B] sm:text-3xl"
                >
                  {vi ? (
                    <>
                      Số bài báo{" "}
                      <span className="text-[#1B6392]">mới nhất</span>
                    </>
                  ) : (
                    <>
                      Latest <span className="text-[#1B6392]">articles</span>
                    </>
                  )}
                </h2>
                <span
                  aria-hidden="true"
                  className="hidden h-px min-w-5 flex-1 bg-[#9B9B9B] sm:block"
                />
                <span
                  aria-hidden="true"
                  className="hidden text-4xl font-bold leading-none text-[#D8D8D8] sm:block"
                >
                  ”
                </span>
              </div>

              {failed.length > 0 && (
                <p
                  role="alert"
                  className="mb-5 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
                >
                  {vi
                    ? "Chưa tải được dữ liệu từ: "
                    : "Unable to load data from: "}
                  {failed.join(", ")}.{" "}
                  {vi ? "Vui lòng thử lại sau." : "Please try again later."}
                </p>
              )}

              <div className="space-y-5">
                {articles.length > 0
                  ? articles
                      .slice(0, 2)
                      .map((article) => (
                        <ArticleCard
                          key={`${article.journalPath}:${article.id}`}
                          article={article}
                          locale={locale}
                        />
                      ))
                  : demoArticles.map((article) => (
                      <DemoArticleCard
                        key={article.cover}
                        article={article}
                        locale={locale}
                      />
                    ))}
              </div>

              <LanguageArticleSection
                language="en"
                articles={englishArticles}
                demoArticle={demoArticles.find(
                  (article) => article.language === "EN",
                )}
                hasPublicArticles={hasPublicArticles}
                locale={locale}
              />
              <LanguageArticleSection
                language="vi"
                articles={vietnameseArticles}
                demoArticle={demoArticles.find(
                  (article) => article.language === "VN",
                )}
                hasPublicArticles={hasPublicArticles}
                locale={locale}
              />
              <NewsSection locale={locale} />
            </div>

            <aside
              aria-label={
                vi ? "Gửi bài và đơn vị" : "Submission and institutions"
              }
              className="min-w-0 space-y-4"
            >
              <Link
                href={`/${locale}/submissions`}
                className="flex min-h-20 items-center justify-center gap-3 rounded-xl bg-[#CD0000] px-5 py-4 text-lg font-semibold text-white transition-colors hover:bg-[#A90000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CD0000]"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-6 w-6"
                >
                  <path
                    d="M3 11.5 21 3l-6.5 18-3.1-7.4L3 11.5Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m11.4 13.6 4.1-4.1"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
                {vi ? "Gửi bài báo" : "Submit an article"}
              </Link>

              <div className="flex min-h-[82px] min-w-0 items-center gap-2 rounded-xl border border-[#E2E2E2] bg-white px-2 py-2 sm:gap-3 sm:px-3">
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center sm:h-[72px] sm:w-[72px]">
                  <Image
                    src="/images/logos/logo_truong.png"
                    alt={
                      vi
                        ? "Logo Trường Đại học Thành Đông"
                        : "Thanh Dong University logo"
                    }
                    width={89}
                    height={89}
                    className="h-full w-full object-contain"
                  />
                </div>
                <p className="min-w-0 flex-1 text-base font-semibold uppercase leading-tight tracking-tight text-[#1B6392] sm:text-xl">
                  Thanh Dong University
                </p>
              </div>

              <div className="flex min-h-[82px] min-w-0 items-center gap-2 rounded-xl border border-[#E2E2E2] bg-white px-2 py-2 sm:gap-3 sm:px-3">
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center sm:h-[72px] sm:w-[72px]">
                  <Image
                    src="/images/logos/logo_khoa_cntt.png"
                    alt={
                      vi
                        ? "Logo Khoa Công nghệ thông tin"
                        : "Faculty of Information Technology logo"
                    }
                    width={89}
                    height={89}
                    className="h-full w-full scale-[0.85] object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-base font-semibold uppercase leading-tight tracking-tight text-[#1B6392] sm:text-xl">
                    Thanh Dong University
                  </p>
                  <p className="mt-1 text-[10px] font-medium uppercase leading-tight tracking-tight text-[#1B6392] sm:text-xs">
                    Faculty of Information Technology
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </div>
    </div>
  );
}
