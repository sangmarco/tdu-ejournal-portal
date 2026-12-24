/* eslint-disable @next/next/no-img-element */
import Image from "next/image";
import Link from "next/link";
import { journals, journalArticles, issueList } from "@/lib/ojs/multiJournal";
import { label } from "@/lib/ojs/publicModel";

type SearchParams = Record<string, string | string[] | undefined>;
const scalar = (value: string | string[] | undefined) =>
  typeof value === "string" ? value : "";
const languageKey = (value: string) => value.toLowerCase().split(/[-_]/)[0];

const pageShell =
  "mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20";

function formatDate(value: string, locale: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  const vi = locale === "vi";
  const q = scalar(query.q).trim().slice(0, 200);
  const directory = await journals(locale);
  const journal = scalar(query.journal).slice(0, 100);
  const selected = journal
    ? directory.filter((j) => j.path === journal)
    : directory;
  const year = /^\d{4}$/.test(scalar(query.year)) ? scalar(query.year) : "";
  const language = /^[a-z]{2,3}$/.test(scalar(query.language))
    ? scalar(query.language)
    : "";
  const sort = scalar(query.sort) === "oldest" ? "oldest" : "newest";
  const requestedPage = /^\d{1,4}$/.test(scalar(query.page))
    ? Math.max(1, Math.min(1000, Number(query.page)))
    : 1;

  const results: PromiseSettledResult<
    Awaited<ReturnType<typeof journalArticles>>
  >[] = [];
  for (let i = 0; i < selected.length; i += 4) {
    results.push(
      ...(await Promise.allSettled(
        selected.slice(i, i + 4).map((j) => journalArticles(j.path)),
      )),
    );
  }
  const failed = selected.filter(
    (_, index) => results[index].status === "rejected",
  );
  const all = results.flatMap((result) =>
    result.status === "fulfilled" ? result.value : [],
  );

  const years = [
    ...new Set(
      all
        .map((a) => a.datePublished.slice(0, 4))
        .filter((y) => /^\d{4}$/.test(y)),
    ),
  ]
    .sort()
    .reverse();
  if (year && !years.includes(year)) years.push(year);
  const languages = [
    ...new Set(all.map((a) => languageKey(a.language)).filter(Boolean)),
  ].sort();
  if (language && !languages.includes(language)) languages.push(language);

  const needle = q.toLocaleLowerCase(locale === "vi" ? "vi" : "en");
  const matches = all
    .filter(
      (a) =>
        (!year || a.datePublished.startsWith(year)) &&
        (!language || languageKey(a.language) === language) &&
        (!needle ||
          [
            ...Object.values(a.title),
            a.authorsString,
            ...Object.values(a.abstract),
            ...(a.oaiMetadata?.subjects.map((s) => s.value) || []),
            ...Object.values(a.sectionName),
          ]
            .join(" ")
            .toLocaleLowerCase(locale === "vi" ? "vi" : "en")
            .includes(needle)),
    )
    .sort(
      (a, b) =>
        (sort === "oldest" ? 1 : -1) *
          a.datePublished.localeCompare(b.datePublished) ||
        a.journalPath.localeCompare(b.journalPath) ||
        a.id - b.id,
    );

  const pages = Math.max(1, Math.ceil(matches.length / 20));
  const page = Math.min(requestedPage, pages);
  const pageUrl = (target: number) =>
    `/${locale}/search?${new URLSearchParams({ q, journal, year, language, sort, page: String(target) })}`;

  const featuredIssue = await (async () => {
    const first = selected[0] ?? directory[0];
    if (!first) return null;
    const issues = await issueList(first.path).catch(() => []);
    const featured =
      issues.find((i) => i.current) ||
      [...issues].sort((a, b) =>
        b.datePublished.localeCompare(a.datePublished),
      )[0];
    return featured ? { journalPath: first.path, issue: featured } : null;
  })();

  const fieldOptions = [
    ...new Set(
      all.map((a) => label(a.sectionName, locale).trim()).filter(Boolean),
    ),
  ].slice(0, 6);

  return (
    <div className="bg-[#FBFBFB] text-[#555]">
      <Image
        src="/images/banners/article-banner.png"
        alt={
          vi
            ? "Banner Tạp chí khoa học Đại học Thành Đông"
            : "Thanh Dong University Scientific Journal banner"
        }
        width={1920}
        height={450}
        sizes="100vw"
        priority
        className="block h-auto w-full"
      />
      <div className="border-y border-[#D5D5D5] bg-white">
        <nav
          aria-label={vi ? "Đường dẫn" : "Breadcrumb"}
          className={`${pageShell} flex flex-wrap items-center gap-x-3 gap-y-1 py-3 text-base font-medium leading-6 text-[#555]`}
        >
          <Link
            href={`/${locale}`}
            className="transition-colors hover:text-[#FB0101] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FB0101]"
          >
            {vi ? "Trang chủ" : "Home"}
          </Link>
          <Link
            href={`/${locale}/register`}
            className="text-[#FB0101] transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FB0101]"
          >
            {vi ? "Đăng ký" : "Register"}
          </Link>
        </nav>
      </div>

      <div className={`${pageShell} py-8 sm:py-10`}>
        <div className="w-full">
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
            {vi ? (
              <>
                <span className="text-black">Tìm bài báo </span>
                <span className="text-[#1B6392]">Khoa Học</span>
              </>
            ) : (
              <>
                <span className="text-black">Search scientific </span>
                <span className="text-[#1B6392]">articles</span>
              </>
            )}
          </h1>
          <form
            action={`/${locale}/search`}
            method="get"
            className="mt-6 space-y-4"
          >
            <input type="hidden" name="journal" value={journal} />
            <input type="hidden" name="year" value={year} />
            <input type="hidden" name="language" value={language} />
            <input type="hidden" name="sort" value={sort} />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
              <label htmlFor="search-query" className="sr-only">
                {vi
                  ? "Từ khóa, tiêu đề hoặc tác giả"
                  : "Keywords, title or author"}
              </label>
              <div className="relative min-w-0 flex-1">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7A7A7A]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="size-5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                  </svg>
                </span>
                <input
                  id="search-query"
                  type="search"
                  name="q"
                  defaultValue={q}
                  maxLength={200}
                  placeholder={
                    vi
                      ? "Tìm theo từ khóa, tác giả, tiêu đề..."
                      : "Search by keyword, author, title..."
                  }
                  className="min-h-12 w-full rounded-[21px] border border-[#D5D5D5] bg-white py-3 pl-11 pr-4 text-base text-[#555] outline-none transition focus:border-[#1B6392] focus:ring-2 focus:ring-[#1B6392]/15"
                />
              </div>
              <button className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-[8px] border border-[#1B2F92] bg-[#1B2F92] px-6 text-base font-semibold text-white transition-colors hover:bg-[#16277A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2F92]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="size-5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                </svg>
                {vi ? "Tìm kiếm" : "Search"}
              </button>
            </div>

            {fieldOptions.length > 0 && (
              <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1">
                {fieldOptions.map((field) => {
                  const active = q === field;
                  const params = new URLSearchParams({
                    q: active ? "" : field,
                    journal,
                    year,
                    language,
                    sort,
                    page: "1",
                  });
                  const chipLabel = field
                    .toLocaleLowerCase(locale === "vi" ? "vi" : "en")
                    .startsWith(vi ? "lĩnh vực" : "field")
                    ? field
                    : vi
                      ? `Lĩnh vực ${field}`
                      : field;
                  return (
                    <Link
                      key={field}
                      href={`/${locale}/search?${params.toString()}`}
                      className={`text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6392] ${active ? "font-semibold text-[#1B6392]" : "text-[#666] hover:text-[#1B6392]"}`}
                    >
                      {chipLabel}
                    </Link>
                  );
                })}
              </div>
            )}
          </form>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
            <p role="status" className="text-[#555]">
              {matches.length}{" "}
              {vi
                ? "kết quả trong dữ liệu công khai đã tải"
                : "results in loaded public data"}
            </p>
            {(q || journal || year || language || sort === "oldest") && (
              <Link
                className="text-[#1B6392] underline underline-offset-4"
                href={`/${locale}/search`}
              >
                {vi ? "Xóa bộ lọc" : "Clear filters"}
              </Link>
            )}
          </div>
        </div>

        {!!failed.length && (
          <p
            role="alert"
            className="mt-6 rounded border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
          >
            {vi
              ? "Kết quả chưa đầy đủ. Không thể tải các tạp chí:"
              : "Results are incomplete. Unable to load journals:"}{" "}
            {failed.map((j) => j.name).join(", ")}
          </p>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)] xl:gap-10">
          <aside className="space-y-8">
            <section
              aria-labelledby="search-filter-title"
              className="overflow-hidden rounded-[23px] border border-[#E2E2E2] bg-white"
            >
              <h2
                id="search-filter-title"
                className="px-5 pb-4 pt-5 text-[28px] font-bold leading-none text-[#1B6392]"
              >
                {vi ? "Bộ lọc" : "Filters"}
              </h2>
              <form
                action={`/${locale}/search`}
                method="get"
                className="space-y-3 px-5 pb-5"
              >
                <input type="hidden" name="q" value={q} />
                <input type="hidden" name="sort" value={sort} />

                <details className="group rounded-sm border border-[#1B6392]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5 text-[16px] leading-6 text-[#555] marker:content-none [&::-webkit-details-marker]:hidden">
                    <span className="text-[#1B6392]">
                      {vi ? "Lĩnh vực" : "Field"}
                    </span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      fill="none"
                      className="size-5 shrink-0 text-[#777] transition-transform duration-150 group-open:rotate-180"
                    >
                      <path
                        d="m5 7.5 5 5 5-5"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </summary>
                  <div className="space-y-3 border-t border-[#D9D9D9] px-3 py-3 text-[15px] leading-6 text-[#555]">
                    <label className="flex cursor-pointer items-center gap-3">
                      <input
                        type="radio"
                        name="journal"
                        value=""
                        defaultChecked={!journal}
                        className="size-[18px] shrink-0 appearance-none rounded-[5px] border-2 border-[#1B6392] bg-white checked:bg-[radial-gradient(circle,#1B6392_32%,transparent_38%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6392]"
                      />
                      <span className="text-[#1B6392]">
                        {vi ? "Tất cả" : "All"}
                      </span>
                    </label>
                    {directory.map((j) => (
                      <label
                        key={j.path}
                        className="flex cursor-pointer items-center gap-3"
                      >
                        <input
                          type="radio"
                          name="journal"
                          value={j.path}
                          defaultChecked={journal === j.path}
                          className="size-[18px] shrink-0 appearance-none rounded-[5px] border-2 border-[#1B6392] bg-white checked:bg-[radial-gradient(circle,#1B6392_32%,transparent_38%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6392]"
                        />
                        <span className="break-words [overflow-wrap:anywhere]">
                          {j.name}
                        </span>
                      </label>
                    ))}
                    {!directory.length && (
                      <p className="text-[#777]">
                        {vi
                          ? "Chưa có dữ liệu lĩnh vực."
                          : "No field data available."}
                      </p>
                    )}
                  </div>
                </details>

                <details className="group rounded-sm border border-[#1B6392]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5 text-[16px] leading-6 text-[#555] marker:content-none [&::-webkit-details-marker]:hidden">
                    <span className="text-[#1B6392]">
                      {vi ? "Năm" : "Year"}
                    </span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      fill="none"
                      className="size-5 shrink-0 text-[#777] transition-transform duration-150 group-open:rotate-180"
                    >
                      <path
                        d="m5 7.5 5 5 5-5"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </summary>
                  <div className="space-y-3 border-t border-[#D9D9D9] px-3 py-3 text-[15px] leading-6 text-[#555]">
                    <label className="flex cursor-pointer items-center gap-3">
                      <input
                        type="radio"
                        name="year"
                        value=""
                        defaultChecked={!year}
                        className="size-[18px] shrink-0 appearance-none rounded-[5px] border-2 border-[#1B6392] bg-white checked:bg-[radial-gradient(circle,#1B6392_32%,transparent_38%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6392]"
                      />
                      <span className="text-[#1B6392]">
                        {vi ? "Tất cả" : "All"}
                      </span>
                    </label>
                    {years.map((y) => (
                      <label
                        key={y}
                        className="flex cursor-pointer items-center gap-3"
                      >
                        <input
                          type="radio"
                          name="year"
                          value={y}
                          defaultChecked={year === y}
                          className="size-[18px] shrink-0 appearance-none rounded-[5px] border-2 border-[#1B6392] bg-white checked:bg-[radial-gradient(circle,#1B6392_32%,transparent_38%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6392]"
                        />
                        <span>{y}</span>
                      </label>
                    ))}
                    {!years.length && (
                      <p className="text-[#777]">
                        {vi
                          ? "Chưa có dữ liệu năm."
                          : "No year data available."}
                      </p>
                    )}
                  </div>
                </details>

                <fieldset className="m-0 min-w-0 border-0 p-0 pt-5">
                  <legend className="sr-only">
                    {vi ? "Ngôn ngữ" : "Language"}
                  </legend>
                  <div className="space-y-4 text-[15px] leading-6 text-[#555]">
                    {(languages.length ? languages : ["vi", "en"]).map((l) => (
                      <label
                        key={l}
                        className="flex cursor-pointer items-center gap-3"
                      >
                        <input
                          type="radio"
                          name="language"
                          value={l}
                          defaultChecked={language === l}
                          className="size-[18px] shrink-0 appearance-none rounded-[5px] border-2 border-[#1B6392] bg-white checked:bg-[radial-gradient(circle,#1B6392_32%,transparent_38%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6392]"
                        />
                        <span className="font-semibold text-black">
                          {l === "vi"
                            ? vi
                              ? "Bài tiếng Việt"
                              : "Vietnamese articles"
                            : l === "en"
                              ? vi
                                ? "Bài tiếng Anh"
                                : "English articles"
                              : l.toUpperCase()}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="pt-5">
                  <button className="inline-flex min-h-9 items-center gap-2 rounded-[2px] bg-[#1B2F92] px-4 py-2 text-[14px] font-medium text-white transition-colors hover:bg-[#16277A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2F92]">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="size-[16px]"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <circle cx="11" cy="11" r="7" />
                      <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                    </svg>
                    <span>{vi ? "Tìm kiếm" : "Search"}</span>
                  </button>
                </div>
              </form>
            </section>

            <section aria-labelledby="latest-issue-title">
              <div className="mb-4 flex items-center gap-3">
                <h2
                  id="latest-issue-title"
                  className="text-2xl font-bold leading-tight text-[#555]"
                >
                  {vi ? "Số mới nhất" : "Latest issue"}
                </h2>
                <span
                  aria-hidden="true"
                  className="h-px min-w-4 flex-1 bg-[#9B9B9B]"
                />
              </div>
              {featuredIssue ? (
                (() => {
                  const issue = featuredIssue.issue;
                  const cover =
                    label(issue.coverUrl, locale) ||
                    "/images/mock-demo/demo1.png";
                  const issueName =
                    issue.identification ||
                    label(issue.title, locale) ||
                    [issue.volume, issue.number, issue.year || ""]
                      .filter(Boolean)
                      .join(" / ");
                  return (
                    <article className="overflow-hidden border border-[#E2E2E2] bg-white">
                      <div className="bg-[#FBFBFB] p-4">
                        <img
                          src={cover}
                          alt={
                            label(issue.coverUrl, locale)
                              ? ""
                              : vi
                                ? "Ảnh bìa minh họa"
                                : "Illustrative cover image"
                          }
                          className="mx-auto h-auto max-h-[260px] w-full max-w-[220px] object-contain"
                          loading="lazy"
                        />
                      </div>
                      <div className="space-y-3 p-4 text-center">
                        {issueName && (
                          <p className="text-sm font-semibold text-[#555]">
                            {issueName}
                          </p>
                        )}
                        {issue.datePublished && (
                          <p className="text-sm text-[#777]">
                            {formatDate(issue.datePublished, locale)}
                          </p>
                        )}
                        <Link
                          href={`/${locale}/journals/${featuredIssue.journalPath}/issues/${issue.id}`}
                          className="inline-flex min-h-10 items-center justify-center rounded bg-[#1B6392] px-5 text-sm font-semibold text-white hover:bg-[#164F75] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6392]"
                        >
                          {vi ? "Xem mục lục" : "View contents"}
                        </Link>
                      </div>
                    </article>
                  );
                })()
              ) : (
                <p className="border border-[#E2E2E2] bg-white p-4 text-sm text-[#666]">
                  {vi
                    ? "Chưa có số đã xuất bản."
                    : "No published issue available."}
                </p>
              )}
            </section>
          </aside>

          <section aria-labelledby="search-results-title" className="min-w-0">
            <div className="mb-5 flex items-end gap-3">
              <h2
                id="search-results-title"
                className="text-3xl font-bold leading-tight text-black sm:text-4xl"
              >
                {q
                  ? vi
                    ? "Kết quả tìm kiếm"
                    : "Search results"
                  : vi
                    ? "Bài mới đề xuất :"
                    : "Suggested articles"}
              </h2>
              <span
                aria-hidden="true"
                className="mb-2 h-px min-w-4 flex-1 bg-transparent"
              />
            </div>

            {!matches.length && (
              <p className="rounded border border-[#E2E2E2] bg-white p-5 text-[#666]">
                {vi
                  ? "Không tìm thấy bài báo phù hợp trong dữ liệu đã tải."
                  : "No matching articles in the loaded data."}
              </p>
            )}

            <div className="space-y-6">
              {matches.slice((page - 1) * 20, page * 20).map((a) => {
                const articleCover =
                  label(a.coverUrl, locale) || "/images/mock-demo/demo1.png";
                const title =
                  label(a.title, locale) ||
                  (vi ? "Chưa có tiêu đề" : "Title unavailable");
                const sectionName = label(a.sectionName, locale);
                const issueLabel = a.datePublished
                  ? formatDate(a.datePublished, locale)
                  : "";
                return (
                  <article
                    key={`${a.journalPath}:${a.id}`}
                    className="grid gap-4 border-b border-[#D5D5D5] pb-6 sm:grid-cols-[168px_minmax(0,1fr)] sm:gap-5"
                  >
                    <Link
                      href={`/${locale}/journals/${a.journalPath}/articles/${a.id}`}
                      className="block w-full max-w-[168px] overflow-hidden border border-[#E2E2E2] bg-[#FBFBFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6392]"
                    >
                      <img
                        src={articleCover}
                        alt={
                          label(a.coverUrl, locale)
                            ? ""
                            : vi
                              ? "Ảnh bìa minh họa"
                              : "Illustrative cover image"
                        }
                        className="aspect-[3/4] h-full w-full object-cover"
                        loading="lazy"
                      />
                    </Link>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                        {sectionName && (
                          <span className="font-medium text-[#1B6392]">
                            {sectionName}
                          </span>
                        )}
                        {(a.language || issueLabel) && (
                          <span className="text-[#777]">
                            {[
                              a.language
                                ? a.language.split(/[-_]/)[0].toUpperCase()
                                : "",
                              issueLabel,
                            ]
                              .filter(Boolean)
                              .join(". ")}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-3 break-words text-2xl font-bold leading-[1.25] text-[#555] [overflow-wrap:anywhere]">
                        <Link
                          href={`/${locale}/journals/${a.journalPath}/articles/${a.id}`}
                          className="transition-colors hover:text-[#1B6392] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6392]"
                        >
                          {title}
                        </Link>
                      </h3>
                      {a.authorsString && (
                        <p className="mt-3 break-words text-base leading-7 text-[#666] [overflow-wrap:anywhere]">
                          {vi ? "Tác giả: " : "Authors: "}
                          {a.authorsString}
                        </p>
                      )}
                      <p className="mt-2 text-sm text-[#777]">
                        <Link
                          href={`/${locale}/journals/${a.journalPath}`}
                          className="text-[#1B6392] underline underline-offset-4"
                        >
                          {directory.find((j) => j.path === a.journalPath)
                            ?.name || a.journalPath}
                        </Link>
                        {a.datePublished ? (
                          <span>
                            {" "}
                            ·{" "}
                            <time dateTime={a.datePublished}>
                              {formatDate(a.datePublished, locale)}
                            </time>
                          </span>
                        ) : null}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-3">
                        <Link
                          href={`/${locale}/journals/${a.journalPath}/articles/${a.id}`}
                          className="inline-flex min-h-10 items-center rounded bg-[#263A9A] px-5 text-sm font-semibold text-white hover:bg-[#1D2E7A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#263A9A]"
                        >
                          {vi ? "Xem bài" : "View article"}
                        </Link>
                        {a.urlPublished && (
                          <a
                            href={a.urlPublished}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 items-center rounded border border-[#263A9A] px-5 text-sm font-semibold text-[#263A9A] hover:bg-[#F5F7FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#263A9A]"
                          >
                            {vi ? "Xem trên OJS" : "View on OJS"}
                            <span className="sr-only">
                              {vi ? " (mở tab mới)" : " (opens in new tab)"}
                            </span>
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {pages > 1 && (
              <nav
                aria-label={vi ? "Phân trang kết quả" : "Search pagination"}
                className="mt-8 flex flex-wrap items-center gap-4 text-sm"
              >
                {page > 1 && (
                  <Link
                    rel="prev"
                    className="text-[#1B6392] underline underline-offset-4"
                    href={pageUrl(page - 1)}
                  >
                    {vi ? "Trang trước" : "Previous"}
                  </Link>
                )}
                <span className="text-[#555]">
                  {vi ? "Trang" : "Page"} {page} / {pages}
                </span>
                {page < pages && (
                  <Link
                    rel="next"
                    className="text-[#1B6392] underline underline-offset-4"
                    href={pageUrl(page + 1)}
                  >
                    {vi ? "Trang sau" : "Next"}
                  </Link>
                )}
              </nav>
            )}

            <div className="mt-10 grid gap-4 md:grid-cols-2">
              <section
                aria-labelledby="search-notice-title"
                className="rounded-[23px] border border-[#B2B2B2] bg-white p-5"
              >
                <h2
                  id="search-notice-title"
                  className="text-xl font-bold text-[#1B6392]"
                >
                  {vi ? "Thông báo" : "Notices"}
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#666]">
                  {vi
                    ? "Thông báo chính thức sẽ được cập nhật từ hệ thống tạp chí khi có dữ liệu công khai."
                    : "Official notices will appear here when public journal data is available."}
                </p>
              </section>

              <section
                aria-labelledby="author-cta-title"
                className="rounded-[23px] border border-[#B2B2B2] bg-white p-5"
              >
                <h2
                  id="author-cta-title"
                  className="text-xl font-bold leading-tight text-[#1B6392] sm:text-2xl"
                >
                  {vi
                    ? "Dành cho tác giả, phản biện"
                    : "For authors and reviewers"}
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#666]">
                  {vi
                    ? "Hướng dẫn, mẫu bản thảo, quy trình phản biện và thông tin gửi bài."
                    : "Guidelines, manuscript templates, peer-review process, and submission information."}
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    href={`/${locale}/author-guidelines`}
                    className="inline-flex min-h-10 items-center justify-center rounded border border-[#1B2F92] bg-white px-4 text-sm font-semibold text-[#1B2F92] hover:bg-[#F3F6FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2F92]"
                  >
                    {vi ? "Hướng dẫn tác giả" : "Author guidelines"}
                  </Link>
                  <Link
                    href={`/${locale}/login`}
                    className="inline-flex min-h-10 items-center justify-center rounded border border-[#1B2F92] bg-[#1B2F92] px-4 text-sm font-semibold text-white hover:bg-[#16277A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2F92]"
                  >
                    {vi ? "Gửi bài" : "Submit"}
                  </Link>
                </div>
              </section>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
