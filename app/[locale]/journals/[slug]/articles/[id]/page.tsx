import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { journals, journalArticles, issueDetail } from '@/lib/ojs/multiJournal';
import { label, id as validId } from '@/lib/ojs/publicModel';
import { ArticleActions } from '@/components/article/ArticleActions';

const pageShell = 'mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20';
const cardPadding = 'p-4 sm:p-6 lg:px-6 lg:py-6 xl:px-7 xl:py-7';
const linkBase = 'transition-colors hover:text-[#FB0101] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FB0101]';
const headingClass = 'text-2xl font-bold leading-8 text-[#555]';

export default async function ArticlePage({ params }: { params: Promise<{ locale: string; slug: string; id: string }> }) {
  const { locale, slug, id } = await params;
  const vi = locale === 'vi';
  const journal = (await journals(locale)).find(j => j.path === slug);
  if (!journal || !/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) notFound();

  const result = await journalArticles(slug)
    .then(articles => ({ articles, failed: false }))
    .catch(() => ({ articles: [], failed: true }));

  if (result.failed) {
    return (
      <section className="min-h-[40vh] bg-[#FBFBFB] py-10 text-[#555]">
        <div className={pageShell}>
          <p role="alert" className="border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
            {vi ? 'Không thể tải bài báo từ OJS. Vui lòng thử lại.' : 'Unable to load the article from OJS. Please try again.'}
          </p>
        </div>
      </section>
    );
  }

  const article = result.articles.find(a => a.id === Number(id));
  if (!article) notFound();

  const issueId = validId(article.issueId) ? article.issueId : null;
  const issue = issueId ? await issueDetail(slug, issueId).catch(() => null) : null;
  const title = label(article.title, locale);
  const sectionName = label(article.sectionName, locale);
  const issueName = issue
    ? issue.identification || label(issue.title, locale) || [issue.volume, issue.number, String(issue.year || '')].filter(Boolean).join(' / ')
    : '';
  const abstractEntries = Object.entries(article.abstract).filter(([, text]) => text.trim());
  const keywords = [...new Set((article.oaiMetadata?.subjects ?? []).map(subject => subject.value.trim()).filter(Boolean))];
  const issueHref = `/${locale}/journals/${slug}/issues/${issue?.id ?? issueId ?? ''}`;

  const citationData = {
    title,
    authors: article.authorsString,
    journalName: journal.name,
    year: article.datePublished ? article.datePublished.slice(0, 4) : (issue?.year ? String(issue.year) : ''),
    volume: issue?.volume,
    number: issue?.number,
    pages: article.pages,
    url: article.urlPublished,
  };

  const infoPanel = (heading: string, value: string, href?: string) => (
    <section className="overflow-hidden rounded-[5px] border border-[#A7A7A7]">
      <h2 className="flex min-h-[42px] items-center justify-center bg-[#D8D8D8] px-3 py-1 text-center text-base font-bold leading-6 text-[#4B4B4B]">
        {heading}
      </h2>
      <p className="px-3.5 py-3 text-base font-medium leading-6 text-[#E30303]">
        {href ? (
          <Link href={href} className="break-words transition-colors hover:text-[#9C0000] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E30303] [overflow-wrap:anywhere]">
            {value}
          </Link>
        ) : value}
      </p>
    </section>
  );

  return (
    <article className="bg-[#FBFBFB] text-[#555]">
      <Image
        src="/images/banners/article-banner.png"
        alt={vi ? 'Banner Tạp chí khoa học Đại học Thành Đông' : 'Thanh Dong University Scientific Journal banner'}
        width={1920}
        height={450}
        sizes="100vw"
        priority
        className="block h-auto w-full"
      />

      <div className="border-y border-[#D5D5D5] bg-white">
        <nav aria-label={vi ? 'Đường dẫn' : 'Breadcrumb'} className={`${pageShell} flex flex-wrap items-center gap-x-3 gap-y-1 py-3 text-base font-medium leading-6 text-[#555]`}>
          <Link href={`/${locale}`} className={linkBase}>
            {vi ? 'Trang chủ' : 'Home'}
          </Link>
          {(issueName || issueId) && (
            <Link href={issueHref} className={linkBase}>
              {issueName || (vi ? 'Mục lục' : 'Contents')}
            </Link>
          )}
          {sectionName && (
            <span aria-current="page" className="text-[#FB0101]">{sectionName}</span>
          )}
        </nav>
      </div>

      <div className={pageShell}>
        <div className="pt-6 sm:pt-8">
          {sectionName && (
            <div className="flex items-center gap-3 px-4 sm:px-6 lg:px-6 xl:px-7">
              <p className="shrink-0 text-3xl font-semibold leading-tight tracking-[-0.02em] text-[#000E50] sm:text-4xl">
                {sectionName}
              </p>
              <span aria-hidden="true" className="hidden h-px min-w-6 flex-1 bg-[#848484] sm:block" />
              <span aria-hidden="true" className="hidden shrink-0 gap-1.5 sm:flex">
                {Array.from({ length: 4 }, (_, index) => (
                  <span key={index} className="h-[35px] w-[19px] bg-[#D9D9D9]" />
                ))}
              </span>
            </div>
          )}

          <div className={`mt-8 border border-[#E2E2E2] bg-white ${cardPadding}`}>
            <div className="grid gap-8 lg:grid-cols-[279px_minmax(0,1fr)] lg:gap-11">
              <div className="order-1 min-w-0 lg:order-2">
                <header>
                  <h1 className="break-words text-[1.75rem] font-bold leading-[1.25] text-[#555] [overflow-wrap:anywhere] sm:text-[2rem] sm:leading-[1.25]">
                    {title || (vi ? 'Chưa có tiêu đề' : 'Title unavailable')}
                  </h1>
                  {article.authorsString && (
                    <p className="mt-2 break-words text-base italic leading-7 text-[#555] [overflow-wrap:anywhere]">{article.authorsString}</p>
                  )}
                </header>

                {article.urlPublished && (
                  <a
                    href={article.urlPublished}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 flex min-h-11 w-full items-center justify-center rounded-lg border border-[#9C0000] bg-white px-3 text-base font-medium text-[#FB0101] transition-colors hover:bg-[#FB0101] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FB0101] lg:hidden"
                  >
                    PDF
                    <span className="sr-only">{vi ? ' (mở trên OJS trong tab mới)' : ' (opens on OJS in a new tab)'}</span>
                  </a>
                )}

                <section className="mt-8">
                  <h2 className={headingClass}>{vi ? 'Tóm tắt' : 'Abstract'}</h2>
                  {abstractEntries.length ? (
                    <div className="mt-3 space-y-5 text-base leading-[30px] text-[#555]">
                      {abstractEntries.map(([language, text]) => (
                        <p key={language} lang={language.replace('_', '-')} className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                          {text}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-base leading-[30px] text-[#555]">
                      {vi ? 'Nguồn công khai hiện chưa cung cấp tóm tắt.' : 'An abstract is not currently available from the public source.'}
                    </p>
                  )}
                </section>

                {keywords.length > 0 && (
                  <section className="mt-8">
                    <h2 className={headingClass}>{vi ? 'Từ khóa' : 'Keywords'}</h2>
                    <p className="mt-3 break-words text-base leading-[30px] text-[#555] [overflow-wrap:anywhere]">
                      {keywords.join(', ')}
                    </p>
                  </section>
                )}

                <section className="mt-8">
                  <h2 className={headingClass}>{vi ? 'Tài liệu tham khảo' : 'References'}</h2>
                  <p className="mt-3 text-base leading-[30px] text-[#555]">
                    {vi
                      ? 'Nguồn công khai hiện chưa cung cấp danh mục tài liệu tham khảo.'
                      : 'The public source does not currently provide a reference list.'}
                  </p>
                </section>
              </div>

              <aside aria-label={vi ? 'Thông tin bài báo' : 'Article information'} className="order-2 min-w-0 self-start lg:order-1">
                <div className="space-y-7">
                  {article.urlPublished && (
                    <a
                      href={article.urlPublished}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hidden min-h-11 w-full items-center justify-center rounded-lg border border-[#9C0000] bg-white px-3 text-base font-medium text-[#FB0101] transition-colors hover:bg-[#FB0101] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FB0101] lg:flex"
                    >
                      PDF
                      <span className="sr-only">{vi ? ' (mở trên OJS trong tab mới)' : ' (opens on OJS in a new tab)'}</span>
                    </a>
                  )}

                  {article.datePublished && (
                    <section className="rounded-[5px] border border-[#A7A7A7]">
                      <div className="flex flex-wrap items-baseline gap-x-1.5 px-3.5 py-3 leading-6">
                        <h2 className="text-base font-bold text-[#4B4B4B]">{vi ? 'Đã xuất bản :' : 'Published:'}</h2>
                        <time dateTime={article.datePublished} className="text-base text-[#555]">{article.datePublished}</time>
                      </div>
                      {/* DOI and view counters stay hidden because the public OJS endpoints expose neither. */}
                    </section>
                  )}

                  {(issueName || issueId) && infoPanel(vi ? 'Số xuất bản' : 'Issue', issueName || (vi ? 'Mục lục' : 'Contents'), issueHref)}

                  {sectionName && infoPanel(vi ? 'Chuyên mục' : 'Section', sectionName)}

                  <section className="overflow-hidden rounded-[5px] border border-[#A7A7A7]">
                    <h2 className="flex min-h-[42px] items-center justify-center bg-[#D8D8D8] px-3 py-1 text-center text-base font-bold leading-6 text-[#4B4B4B]">
                      {vi ? 'Cách trích dẫn' : 'How to cite'}
                    </h2>
                    <div className="px-3.5 py-3">
                      <ArticleActions citation={citationData} locale={locale} />
                    </div>
                  </section>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
