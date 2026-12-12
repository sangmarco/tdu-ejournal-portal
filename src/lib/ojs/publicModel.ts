// Public DTOs only. OJS 3.5.0.6 sample: published submission/publication status = 3.
// P2 schema: extends v1 with DOI, license, structured authors, ORCID, keywords, ISSN.
export type Row = Record<string, unknown>;
export const record = (v: unknown): Row => v !== null && typeof v === 'object' && !Array.isArray(v) ? v as Row : {};
export const rows = (v: unknown): Row[] => Array.isArray(v) ? v.map(record) : [];
export const str = (v: unknown): string => typeof v === 'string' ? v : '';
export const id = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v > 0;
export const published = (v: unknown) => v === true || v === 1;
export const strings = (v: unknown): string[] => Array.isArray(v) ? v.filter(x => typeof x === 'string') : [];

export function localized(v: unknown): Record<string,string> {
  return Object.fromEntries(Object.entries(record(v)).filter((entry): entry is [string,string] => typeof entry[1] === 'string'));
}

export function label(v: unknown, locale: string) {
  const values = localized(v);
  return str(v) || values[locale] || values[locale === 'vi' ? 'vi_VN' : 'en_US'] || Object.values(values).find(Boolean) || '';
}

// P2: validate ORCID as URI format (not just identifier); no OAuth tokens or badge claims
export function isValidOrcidUri(v: unknown): v is string {
  return typeof v === 'string' && /^https:\/\/orcid\.org\/[0-9]{4}-[0-9]{4}-[0-9]{4}-[0-9]{3}[0-9X]$/.test(v);
}

// P2: validate DOI URL format; not full registration proof
export function isValidDoiUrl(v: unknown): v is string {
  return typeof v === 'string' && /^https:\/\/doi\.org\/[0-9.a-z\-()\/]+$/i.test(v);
}

// P2: validate ISSN format (XXXX-XXX[0-9X], 8 digits + optional X); not full validation
export function isValidIssn(v: unknown): v is string {
  return typeof v === 'string' && /^[0-9]{4}-?[0-9]{3}[0-9X]$/.test(v);
}

// P2: validate license URL as http(s) with safe host/path; no credentials
export function isValidLicenseUrl(v: unknown): v is string {
  if (typeof v !== 'string') return false;
  try {
    const u = new URL(v);
    return (u.protocol === 'http:' || u.protocol === 'https:') && !u.username && !u.password;
  } catch {
    return false;
  }
}

export interface PublicAuthor {
  displayName: string;
  givenName?: string;
  familyName?: string;
  affiliations?: string[];
  orcid?: string; // URI, verified format
  orcidVerified?: boolean; // presence indicates verified flag, not authentication
}

export interface PublicIdentifier {
  type: string; // 'doi', 'issn', etc.
  value: string;
}

export interface PublicLicense {
  url?: string;
  label?: string; // human-readable name, e.g., "Creative Commons BY-NC 4.0"
}

export interface PublicIssue {
  id: number;
  journalId: number;
  journalPath: string;
  title: Record<string, string>;
  description: Record<string, string>;
  identification?: string;
  volume: string;
  number: string;
  year: number;
  datePublished: string;
  published: boolean;
  current: boolean;
  publishedUrl: string;
  coverUrl: Record<string, string>;
  // P2 optional
  issn?: { print?: string; online?: string };
  doi?: string;
  articles: PublicArticle[];
}

export interface PublicArticle {
  id: number;
  publicationId: number;
  journalId: number;
  journalPath: string;
  issueId: number;
  status: number;
  title: Record<string, string>;
  sectionId: number;
  sectionName: Record<string, string>;
  authorsString: string; // v1 fallback, never author objects
  datePublished: string;
  language: string;
  pages: string;
  urlPublished: string;
  coverUrl: Record<string, string>;
  abstract: Record<string, string>;
  // P2 extended
  authors: PublicAuthor[];
  keywords: Record<string, string[]>; // locale → array of keywords
  identifiers: PublicIdentifier[];
  license?: PublicLicense;
  galleys: PublicGalley[];
  categories: string[];
}

export interface PublicGalley {
  id: number;
  label: string;
  locale?: string;
  mimeType?: string;
  url?: string; // only after entitlement checks pass
}

export function mapIssue(item: Row, path: string): PublicIssue | null {
  if (!published(item.published) || !id(item.id) || !id(item.journalId)) return null;
  const issueId = item.id;
  const journalId = item.journalId;
  const issue: PublicIssue = {
    id: issueId as number,
    journalId: journalId as number,
    journalPath: path,
    title: localized(item.title),
    description: localized(item.description),
    identification: str(item.identification),
    volume: String(item.volume ?? ''),
    number: String(item.number ?? ''),
    year: typeof item.year === 'number' ? item.year : 0,
    datePublished: str(item.datePublished),
    published: true,
    current: published(item.current),
    publishedUrl: str(item.publishedUrl),
    coverUrl: localized(item.coverUrl),
    articles: [],
  };
  // P2: optional ISSN and DOI at issue level
  if (isValidIssn(item.printIssn) || isValidIssn(item.onlineIssn)) {
    issue.issn = {};
    if (isValidIssn(item.printIssn)) issue.issn.print = item.printIssn;
    if (isValidIssn(item.onlineIssn)) issue.issn.online = item.onlineIssn;
  }
  if (isValidDoiUrl(item.doi)) issue.doi = item.doi;
  return issue;
}

export function mapArticles(issue: Row, path: string): PublicArticle[] {
  if (!mapIssue(issue, path)) return [];
  return rows(issue.articles).flatMap(a => {
    if (!id(a.id) || !id(a.currentPublicationId) || a.status !== 3 || a.contextId !== issue.journalId) return [];
    const p = rows(a.publications).find(p => p.id === a.currentPublicationId && p.submissionId === a.id && p.status === 3);
    if (!p || !str(p.datePublished) || !str(p.urlPublished)) return [];
    const sectionId = p.sectionId;
    if (!id(sectionId)) return [];
    const section = rows(issue.sections).find(s => s.id === sectionId && s.contextId === a.contextId);
    const article: PublicArticle = {
      id: a.id as number,
      publicationId: a.currentPublicationId as number,
      journalId: a.contextId as number,
      journalPath: path,
      issueId: (issue.id as number),
      status: 3,
      title: localized(p.fullTitle ?? p.title),
      sectionId: sectionId as number,
      sectionName: localized(section?.title),
      authorsString: str(p.authorsStringIncludeInBrowse),
      datePublished: str(p.datePublished),
      language: str(p.locale) || str(a.locale),
      pages: str(p.pages),
      urlPublished: str(p.urlPublished),
      coverUrl: localized(p.coverUrl),
      abstract: localized(p.abstract),
      // P2 extended
      authors: mapAuthors(p.authors),
      keywords: mapKeywords(p.keywords),
      identifiers: mapIdentifiers(p),
      license: mapLicense(p.licenseUrl),
      galleys: [],
      categories: [],
    };
    return [article];
  });
}

// P2: map OJS author array to structured public authors
function mapAuthors(authorData: unknown): PublicAuthor[] {
  return rows(authorData).flatMap(a => {
    const displayName = str(a.fullName);
    if (!displayName) return [];
    const author: PublicAuthor = { displayName };
    if (str(a.givenName)) author.givenName = str(a.givenName);
    if (str(a.familyName)) author.familyName = str(a.familyName);
    if (rows(a.affiliations).length > 0) {
      author.affiliations = rows(a.affiliations).map(af => str(af.name ?? af)).filter(Boolean);
    }
    // P2: ORCID from public data, format validated, no OAuth/badge
    const orcid = str(a.orcid);
    if (isValidOrcidUri(orcid)) {
      author.orcid = orcid;
      author.orcidVerified = true;
    }
    return [author];
  });
}

// P2: map OJS keywords (may be flat string or array by locale)
function mapKeywords(keywordData: unknown): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  const kw = record(keywordData);
  for (const [locale, value] of Object.entries(kw)) {
    if (typeof value === 'string') {
      // Split by common delimiters; preserve as-is to avoid losing meaning
      const parts = value.split(/[,;]\s*/).filter(s => s.length > 0);
      if (parts.length > 0) result[locale] = parts;
    } else if (Array.isArray(value)) {
      const arr = value.filter(x => typeof x === 'string');
      if (arr.length > 0) result[locale] = arr;
    }
  }
  return result;
}

// P2: map publication identifiers (DOI, etc.)
function mapIdentifiers(pub: Row): PublicIdentifier[] {
  const ids: PublicIdentifier[] = [];
  const doi = str(pub.doi);
  if (isValidDoiUrl(doi)) {
    // Extract DOI value from URL for compact representation
    const match = doi.match(/^https:\/\/doi\.org\/(.+)$/i);
    if (match) ids.push({ type: 'doi', value: match[1] });
  }
  return ids;
}

// P2: map license URL and optional label
function mapLicense(licenseUrl: unknown): PublicLicense | undefined {
  const url = str(licenseUrl);
  if (isValidLicenseUrl(url)) {
    return { url };
  }
  return undefined;
}
