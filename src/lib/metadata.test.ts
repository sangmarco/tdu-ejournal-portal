import test from 'node:test';
import assert from 'node:assert/strict';
import { generateScholarlyArticleLD, generateCitationMeta, generateAlternateLinks, sanitizeText } from './metadata';

const article = {
  id: 1,
  publicationId: 11,
  journalId: 7,
  journalPath: 'sample',
  issueId: 2,
  status: 3,
  title: { vi: 'Bài báo mẫu', en: 'Sample Article' },
  sectionId: 1,
  sectionName: { en: 'Articles' },
  authorsString: 'Alice Smith, Bob Jones',
  datePublished: '2026-01-15',
  language: 'en',
  pages: '123-145',
  urlPublished: 'https://journals.example/sample/article/view/article-slug',
  coverUrl: {},
  abstract: {
    en: 'This is a sample abstract for academic purposes.',
    vi: 'Đây là tóm tắt mẫu cho mục đích học thuật.',
  },
  authors: [
    {
      displayName: 'Alice Smith',
      givenName: 'Alice',
      familyName: 'Smith',
      orcid: 'https://orcid.org/0000-0002-1825-0097',
      orcidVerified: true,
    },
    {
      displayName: 'Bob Jones',
      givenName: 'Bob',
      familyName: 'Jones',
    },
  ],
  keywords: {
    en: ['machine learning', 'AI', 'neural networks'],
    vi: ['học máy', 'trí tuệ nhân tạo'],
  },
  identifiers: [{ type: 'doi', value: '10.1234/example' }],
  license: { url: 'https://creativecommons.org/licenses/by-nc/4.0/' },
  galleys: [],
  categories: [],
};

test('P2: ScholarlyArticle JSON-LD includes verified fields only', () => {
  const ld = generateScholarlyArticleLD(article, 'en');
  assert.equal(ld['@context'], 'https://schema.org');
  assert.equal(ld['@type'], 'ScholarlyArticle');
  assert.equal(ld.headline, 'Sample Article');
  assert.equal(ld.url, 'https://journals.example/sample/article/view/article-slug');
  assert.equal(ld.datePublished, '2026-01-15');
  assert.equal(ld.inLanguage, 'en');
  assert.equal(ld.author?.[0].name, 'Alice Smith');
  assert.equal(ld.author?.[0].identifier, 'https://orcid.org/0000-0002-1825-0097');
  assert.equal(ld.author?.[1].name, 'Bob Jones');
  assert.equal(ld.author?.[1].identifier, undefined);
  assert.equal(ld.keywords, 'machine learning, AI, neural networks');
  assert.ok(ld.identifier && ld.identifier.length > 0);
  assert.equal(ld.identifier?.[0]['@type'], 'PropertyValue');
  assert.equal(ld.identifier?.[0].name, 'DOI');
  assert.equal(ld.identifier?.[0].value, '10.1234/example');
  assert.equal(ld.license, 'https://creativecommons.org/licenses/by-nc/4.0/');
});

test('P2: ScholarlyArticle falls back to other locale for abstract/keywords', () => {
  const ld = generateScholarlyArticleLD(article, 'vi');
  assert.equal(ld.headline, 'Bài báo mẫu');
  assert.equal(ld.inLanguage, 'en'); // article.language takes precedence
  assert.ok(ld.description?.includes('tóm tắt'));
});

test('P2: Citation meta tags include OpenGraph and citation formats', () => {
  const tags = generateCitationMeta(article, 'en');
  const tagMap = Object.fromEntries(tags.map(t => [t.name, t.content]));
  
  assert.equal(tagMap['og:type'], 'article');
  assert.equal(tagMap['og:title'], 'Sample Article');
  assert.equal(tagMap['og:url'], 'https://journals.example/sample/article/view/article-slug');
  assert.equal(tagMap['citation_title'], 'Sample Article');
  assert.equal(tagMap['citation_publication_date'], '2026-01-15');
  assert.equal(tagMap['citation_doi'], '10.1234/example');
  assert.equal(tagMap['citation_language'], 'en');
  
  // Check for author tags
  const authorTags = tags.filter(t => t.name === 'citation_author');
  assert.equal(authorTags.length, 2);
  assert.equal(authorTags[0].content, 'Alice Smith');
  assert.equal(authorTags[1].content, 'Bob Jones');
});

test('P2: Sanitize text removes quotes, angle brackets and limits length', () => {
  assert.equal(sanitizeText('  Hello   World  '), 'Hello World');
  assert.equal(sanitizeText('Text <script>alert("xss")</script>'), 'Text scriptalert(xss)/script');
  assert.equal(sanitizeText('"Quoted"'), 'Quoted');
  
  const long = 'x'.repeat(200);
  const sanitized = sanitizeText(long);
  assert.ok(sanitized.length <= 160);
});

test('P2: Alternate links include canonical and hreflang', () => {
  const links = generateAlternateLinks(article, 'en', ['en', 'vi']);
  
  const canonical = links.find(l => l.rel === 'canonical');
  assert.equal(canonical?.href, 'https://journals.example/sample/article/view/article-slug');
  
  const viLink = links.find(l => l.hrefLang === 'vi');
  assert.ok(viLink);
  assert.equal(viLink?.rel, 'alternate');
  
  const xDefault = links.find(l => l.hrefLang === 'x-default');
  assert.ok(xDefault);
});

test('P2: Metadata handles missing optional fields gracefully', () => {
  const minimal = {
    ...article,
    authors: [],
    keywords: {},
    identifiers: [],
    license: undefined,
    abstract: {},
  };
  
  const ld = generateScholarlyArticleLD(minimal, 'en');
  assert.equal(ld.author, undefined);
  assert.equal(ld.keywords, undefined);
  assert.equal(ld.identifier, undefined);
  assert.equal(ld.license, undefined);
  assert.equal(ld.description, undefined);
});
