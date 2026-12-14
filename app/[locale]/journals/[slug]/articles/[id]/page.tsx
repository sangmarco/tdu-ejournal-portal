<<<<<<< Updated upstream
import Image from 'next/image';
=======
/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
>>>>>>> Stashed changes
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { journals, articleDetail } from '@/lib/ojs/multiJournal';
import { label, id as validId } from '@/lib/ojs/publicModel';
import { pickLocalizedSubjects, pickLocalizedText } from '@/lib/ojs/localized';
import { ArticleActions } from '@/components/article/ArticleActions';
<<<<<<< Updated upstream
import { PdfAccessButton } from '@/components/article/PdfAccessButton';

const pageShell = 'mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-20';
const cardPadding = 'p-4 sm:p-6 lg:px-6 lg:py-6 xl:px-7 xl:py-7';
const linkBase = 'transition-colors hover:text-[#FB0101] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FB0101]';
const headingClass = 'text-2xl font-bold leading-8 text-[#555]';
=======
import { htmlToPlainText, metadataDescription, portalUrl } from '@/lib/metadata';
>>>>>>> Stashed changes

type ArticleParams = { locale: string; slug: string; id: string };

async function loadArticle({ locale, slug, id }: ArticleParams) {
  const journal = (await journals(locale)).find(item => item.path === slug);
  if (!journal || !/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) return null;
  const detail = await articleDetail(slug, Number(id));
  return detail ? { ...detail, journal } : null;
}

export async function generateMetadata({ params }: { params: Promise<ArticleParams> }): Promise<Metadata> {
  const route = await params;
  const loaded = await loadArticle(route).catch(() => null);
  if (!loaded) return {};
  const title = label(loaded.article.title, route.locale);
  const description = metadataDescription(label(loaded.article.abstract, route.locale));
  const canonical = portalUrl(`/${route.locale}/journals/${route.slug}/articles/${route.id}`);
  const authors = loaded.article.authors.map(author => author.displayName);
  const doi = loaded.article.identifiers.find(identifier => identifier.type === 'doi')?.value;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { type: 'article', title, description, url: canonical },
    other: {
      ...(authors.length ? { citation_author: authors } : {}),
      citation_title: title,
      citation_publication_date: loaded.article.datePublished,
      ...(doi ? { citation_doi: doi } : {}),
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<ArticleParams> }) {
  const { locale, slug, id } = await params;
  const vi = locale === 'vi';
<<<<<<< Updated upstream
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
    ? label(issue.title, locale) || issue.identification || [issue.volume, issue.number, String(issue.year || '')].filter(Boolean).join(' / ')
    : '';
  const abstract = pickLocalizedText(article.abstract, locale);
  const keywords = pickLocalizedSubjects(article.oaiMetadata?.subjects ?? [], locale);
  const issueHref = `/${locale}/journals/${slug}/issues/${issue?.id ?? issueId ?? ''}`;
=======
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) notFound();
  const result = await loadArticle({ locale, slug, id }).then(value => ({ value, failed: false })).catch(() => ({ value: null, failed: true }));
  if (result.failed) return <p role="alert" className="p-8">{vi ? 'Không thể tải bài báo từ OJS. Vui lòng thử lại.' : 'Unable to load the article from OJS. Please try again.'}</p>;
  if (!result.value) notFound();
  const { article, journal, issue } = result.value;
  if (!validId(article.issueId)) notFound();
>>>>>>> Stashed changes

  const portalArticleUrl = portalUrl(`/${locale}/journals/${slug}/articles/${id}`);
  const citationData = {
<<<<<<< Updated upstream
    title,
    authors: article.authorsString,
=======
    title: label(article.title, locale),
    authors: article.authors.map(author => author.displayName).join(', ') || article.authorsString,
>>>>>>> Stashed changes
    journalName: journal.name,
    year: article.datePublished ? article.datePublished.slice(0, 4) : (issue?.year ? String(issue.year) : ''),
    volume: issue?.volume,
    number: issue?.number,
    pages: article.pages,
    url: portalArticleUrl,
    doi: article.identifiers.find(identifier => identifier.type === 'doi')?.value,
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: label(article.title, locale),
    ...(htmlToPlainText(label(article.abstract, locale)) ? { abstract: htmlToPlainText(label(article.abstract, locale)) } : {}),
    ...(article.datePublished ? { datePublished: article.datePublished } : {}),
    ...(article.language ? { inLanguage: article.language } : {}),
    ...(article.pages ? { pagination: article.pages } : {}),
    ...(article.authors.length ? { author: article.authors.map(author => ({ '@type': 'Person', name: author.displayName, ...(author.orcid ? { identifier: author.orcid } : {}) })) } : {}),
    ...(article.keywords[locale]?.length ? { keywords: article.keywords[locale] } : {}),
    ...(article.identifiers.length ? { identifier: article.identifiers.map(identifier => ({ '@type': 'PropertyValue', name: identifier.type.toUpperCase(), value: identifier.value })) } : {}),
    ...(article.license?.url ? { license: article.license.url } : {}),
    isPartOf: {
      '@type': 'PublicationIssue',
      ...(issue?.volume ? { isPartOf: { '@type': 'PublicationVolume', volumeNumber: issue.volume } } : {}),
      ...(issue?.number ? { issueNumber: issue.number } : {}),
      name: journal.name,
    },
    url: portalArticleUrl,
  };

<<<<<<< Updated upstream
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
                  <PdfAccessButton slug={slug} articleId={article.id} articleUrl={article.urlPublished} locale={locale} className="mt-5 flex min-h-11 w-full items-center justify-center rounded-lg border border-[#9C0000] bg-white px-3 text-base font-medium text-[#FB0101] transition-colors hover:bg-[#FB0101] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FB0101] disabled:opacity-60 lg:hidden" />
                )}

                <section className="mt-8">
                  <h2 className={headingClass}>{vi ? 'Tóm tắt' : 'Abstract'}</h2>
                  {abstract ? (
                    <p lang={abstract.lang} className="mt-3 whitespace-pre-wrap break-words text-base leading-[30px] text-[#555] [overflow-wrap:anywhere]">
                      {abstract.text}
                    </p>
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
                    <PdfAccessButton slug={slug} articleId={article.id} articleUrl={article.urlPublished} locale={locale} className="hidden min-h-11 w-full items-center justify-center rounded-lg border border-[#9C0000] bg-white px-3 text-base font-medium text-[#FB0101] transition-colors hover:bg-[#FB0101] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FB0101] disabled:opacity-60 lg:flex" />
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
=======
  return <article className="mx-auto w-full max-w-6xl space-y-8 px-4 py-12 [overflow-wrap:anywhere]">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    <nav aria-label={vi ? 'Đường dẫn' : 'Breadcrumb'} className="flex flex-wrap gap-3 text-blue-700 underline">
      <Link href={`/${locale}/journals/${slug}`}>{journal.name}</Link>
      <Link href={`/${locale}/journals/${slug}/issues/${article.issueId}`}>{issue ? issue.identification || label(issue.title, locale) || (vi ? 'Mục lục' : 'Contents') : (vi ? 'Mục lục' : 'Contents')}</Link>
    </nav>
    <header className="space-y-4">
      <p className="text-sm text-slate-600">{label(article.sectionName, locale)}</p>
      <h1 className="text-3xl font-bold leading-tight text-[#205778]">{label(article.title, locale)}</h1>
      {Object.entries(article.title).filter(([, title]) => title && title !== label(article.title, locale)).map(([language, title]) => <p key={language} lang={language.replace('_', '-')} className="text-xl text-slate-700">{title}</p>)}
      {article.authors.length ? <ul className="space-y-1 text-lg font-medium text-slate-800">{article.authors.map((author, index) => <li key={`${author.displayName}-${index}`}>{author.displayName}{author.orcid && <> · <a className="text-sm text-[#205778] underline" href={author.orcid}>ORCID ↗</a></>}</li>)}</ul> : article.authorsString && <p className="text-lg font-medium text-slate-800">{article.authorsString}</p>}
      <div className="flex flex-wrap gap-3 pt-2">
        {article.urlPublished && <div className="space-y-2"><a className="inline-block rounded bg-[#205778] px-4 py-2 text-white font-medium hover:bg-[#18445e] transition-colors" href={article.urlPublished}>{vi ? 'Xem bài trên OJS ↗' : 'View article on OJS ↗'}</a><p className="text-sm text-slate-600">{vi ? 'Liên kết mở trang bài báo trên OJS; tệp toàn văn chỉ xuất hiện tại đó khi quyền truy cập cho phép.' : 'This opens the article landing page on OJS; full-text files appear there only when access permits.'}</p></div>}
      </div>
    </header>
    <div className="grid min-w-0 max-w-full gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <section className="min-w-0 space-y-6">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-900">{vi ? 'Tóm tắt' : 'Abstract'}</h2>
          {Object.values(article.abstract).some(text => htmlToPlainText(text)) ? Object.entries(article.abstract).filter(([, text]) => htmlToPlainText(text)).map(([language, text]) => <p key={language} lang={language.replace('_', '-')} className="whitespace-pre-wrap break-words [overflow-wrap:anywhere] leading-relaxed text-slate-700">{htmlToPlainText(text)}</p>) : <p className="text-slate-600">{vi ? 'Nguồn công khai hiện chưa cung cấp tóm tắt.' : 'An abstract is not currently available from the public source.'}</p>}
        </div>
        {!!(article.keywords[locale]?.length || article.oaiMetadata?.subjects.length) && <div className="min-w-0 space-y-3"><h2 className="text-xl font-semibold text-slate-900">{vi ? 'Từ khóa' : 'Keywords'}</h2><ul className="flex flex-wrap gap-2">{(article.keywords[locale]?.map(value => ({ value, lang: locale })) || article.oaiMetadata?.subjects || []).map((subject, index) => <li key={index} lang={subject.lang?.replace('_', '-')} className="max-w-full break-words rounded bg-slate-100 px-3 py-1 text-sm text-slate-700 [overflow-wrap:anywhere]">{subject.value}</li>)}</ul></div>}
        <ArticleActions citation={citationData} locale={locale} />
      </section>
      <aside className="min-w-0 rounded border bg-slate-50 p-5 space-y-5">
        {label(article.coverUrl, locale) && (
          <div>
            <img
              src={label(article.coverUrl, locale)}
              alt=""
              className="w-full max-w-[200px] h-auto rounded border object-cover shadow-xs mx-auto"
              loading="lazy"
            />
          </div>
        )}
        <div>
          <h2 className="mb-4 text-xl font-semibold text-slate-900">{vi ? 'Thông tin bài báo' : 'Article information'}</h2>
          <dl className="space-y-3 text-sm">
            {article.datePublished && <div><dt className="font-medium text-slate-700">{vi ? 'Ngày xuất bản' : 'Published'}</dt><dd className="text-slate-600">{article.datePublished}</dd></div>}
            {article.language && <div><dt className="font-medium text-slate-700">{vi ? 'Ngôn ngữ' : 'Language'}</dt><dd className="text-slate-600">{article.language}</dd></div>}
            {article.pages && <div><dt className="font-medium text-slate-700">{vi ? 'Trang' : 'Pages'}</dt><dd className="text-slate-600">{article.pages}</dd></div>}
            {article.identifiers.map(identifier => <div key={`${identifier.type}-${identifier.value}`}><dt className="font-medium uppercase text-slate-700">{identifier.type}</dt><dd className="text-slate-600">{identifier.type === 'doi' ? <a className="text-[#205778] underline" href={`https://doi.org/${identifier.value}`}>{identifier.value} ↗</a> : identifier.value}</dd></div>)}
            {article.license?.url && <div><dt className="font-medium text-slate-700">{vi ? 'Giấy phép' : 'License'}</dt><dd><a className="text-[#205778] underline" href={article.license.url}>{vi ? 'Xem giấy phép ↗' : 'View license ↗'}</a></dd></div>}
            {issue && <div><dt className="font-medium text-slate-700">{vi ? 'Số tạp chí' : 'Issue'}</dt><dd className="text-slate-600"><Link href={`/${locale}/journals/${slug}/issues/${issue.id}`} className="text-[#205778] underline">{issue.identification || label(issue.title, locale)}</Link></dd></div>}
          </dl>
>>>>>>> Stashed changes
        </div>
      </div>
    </article>
  );
}
