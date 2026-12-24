// Public DTOs only. OJS 3.5.0.6 sample: published submission/publication status = 3.
// Additive v1 metadata extension. Unknown/invalid/oversized values are omitted.
const LIMITS = {
  locales: 8,
  localized: 20_000,
  authors: 100,
  name: 500,
  affiliations: 20,
  affiliation: 1_000,
  keywords: 100,
  keyword: 500,
} as const;
export type Row = Record<string, unknown>;
export const record = (v: unknown): Row =>
  v !== null && typeof v === "object" && !Array.isArray(v) ? (v as Row) : {};
export const rows = (v: unknown): Row[] =>
  Array.isArray(v) ? v.map(record) : [];
export const str = (v: unknown): string => (typeof v === "string" ? v : "");
export const id = (v: unknown): v is number =>
  typeof v === "number" && Number.isSafeInteger(v) && v > 0;
export const published = (v: unknown) => v === true || v === 1;
export const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];

export function localized(v: unknown): Record<string, string> {
  return Object.fromEntries(
    Object.entries(record(v))
      .slice(0, LIMITS.locales)
      .filter(
        (entry): entry is [string, string] =>
          typeof entry[1] === "string" && entry[1].length <= LIMITS.localized,
      ),
  );
}

export function label(v: unknown, locale: string) {
  const values = localized(v);
  return (
    str(v) ||
    values[locale] ||
    values[locale === "vi" ? "vi_VN" : "en_US"] ||
    Object.values(values).find(Boolean) ||
    ""
  );
}

export function isValidOrcidUri(v: unknown): v is string {
  if (
    typeof v !== "string" ||
    !/^https:\/\/orcid\.org\/[0-9]{4}-[0-9]{4}-[0-9]{4}-[0-9]{3}[0-9X]$/.test(v)
  )
    return false;
  const chars = v.slice("https://orcid.org/".length).replaceAll("-", "");
  let total = 0;
  for (const char of chars.slice(0, 15)) total = (total + Number(char)) * 2;
  const check = (12 - (total % 11)) % 11;
  return chars[15] === (check === 10 ? "X" : String(check));
}

export function normalizeDoi(v: unknown): string | undefined {
  if (typeof v !== "string") return undefined;
  let value = v
    .trim()
    .replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, "")
    .replace(/^doi:\s*/i, "");
  try {
    value = decodeURIComponent(value);
  } catch {
    return undefined;
  }
  if (
    value.length > 255 ||
    !/^10\.\d{4,9}\/[-._;()/:A-Z0-9]+$/i.test(value) ||
    /[\s<>"?#]/.test(value)
  )
    return undefined;
  return value;
}

export function isValidDoiUrl(v: unknown): v is string {
  return (
    typeof v === "string" &&
    /^https:\/\/doi\.org\//i.test(v) &&
    normalizeDoi(v) !== undefined
  );
}

export function isValidIssn(v: unknown): v is string {
  if (typeof v !== "string" || !/^[0-9]{4}-?[0-9]{3}[0-9X]$/.test(v))
    return false;
  const chars = v.replace("-", "");
  const sum = [...chars.slice(0, 7)].reduce(
    (n, char, i) => n + Number(char) * (8 - i),
    0,
  );
  const check = (11 - (sum % 11)) % 11;
  return chars[7] === (check === 10 ? "X" : String(check));
}

// P2: validate license URL as http(s) with safe host/path; no credentials
export function isValidLicenseUrl(v: unknown): v is string {
  if (typeof v !== "string") return false;
  try {
    const u = new URL(v);
    return (
      (u.protocol === "http:" || u.protocol === "https:") &&
      !u.username &&
      !u.password
    );
  } catch {
    return false;
  }
}

export interface PublicAuthor {
  displayName: string;
  givenName?: string;
  familyName?: string;
  affiliations?: string[];
  orcid?: string; // checksum-valid identifier from the public upstream; not OAuth verification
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
  if (!published(item.published) || !id(item.id) || !id(item.journalId))
    return null;
  const issueId = item.id;
  const journalId = item.journalId;
  const issue: PublicIssue = {
    id: issueId as number,
    journalId: journalId as number,
    journalPath: path,
    title: localized(item.title),
    description: localized(item.description),
    identification: str(item.identification),
    volume: String(item.volume ?? ""),
    number: String(item.number ?? ""),
    year: typeof item.year === "number" ? item.year : 0,
    datePublished: str(item.datePublished),
    published: true,
    current: published(item.current),
    publishedUrl: str(item.publishedUrl),
    coverUrl: localized(item.coverUrl),
    articles: [],
  };
  // P2: optional ISSN and DOI at issue level
  const sourceIssn = record(item.issn);
  const printIssn = sourceIssn.print ?? item.printIssn;
  const onlineIssn = sourceIssn.online ?? item.onlineIssn;
  if (isValidIssn(printIssn) || isValidIssn(onlineIssn)) {
    issue.issn = {};
    if (isValidIssn(printIssn)) issue.issn.print = printIssn;
    if (isValidIssn(onlineIssn)) issue.issn.online = onlineIssn;
  }
  if (isValidDoiUrl(item.doi)) issue.doi = item.doi;
  return issue;
}

export function mapArticles(issue: Row, path: string): PublicArticle[] {
  if (!mapIssue(issue, path)) return [];
  return rows(issue.articles).flatMap((a) => {
    if (
      !id(a.id) ||
      !id(a.currentPublicationId) ||
      a.status !== 3 ||
      a.contextId !== issue.journalId
    )
      return [];
    const p = rows(a.publications).find(
      (p) =>
        p.id === a.currentPublicationId &&
        p.submissionId === a.id &&
        p.status === 3,
    );
    if (!p || !str(p.datePublished) || !str(p.urlPublished)) return [];
    const sectionId = p.sectionId;
    if (!id(sectionId)) return [];
    const section = rows(issue.sections).find(
      (s) => s.id === sectionId && s.contextId === a.contextId,
    );
    const article: PublicArticle = {
      id: a.id as number,
      publicationId: a.currentPublicationId as number,
      journalId: a.contextId as number,
      journalPath: path,
      issueId: issue.id as number,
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
  return rows(authorData)
    .slice(0, LIMITS.authors)
    .flatMap((a) => {
      const displayName = str(a.fullName);
      if (!displayName || displayName.length > LIMITS.name) return [];
      const author: PublicAuthor = { displayName };
      if (str(a.givenName).length <= LIMITS.name && str(a.givenName))
        author.givenName = str(a.givenName);
      if (str(a.familyName).length <= LIMITS.name && str(a.familyName))
        author.familyName = str(a.familyName);
      const affiliations = rows(a.affiliations)
        .slice(0, LIMITS.affiliations)
        .map((af) => str(af.name ?? af))
        .filter(
          (value) => value.length > 0 && value.length <= LIMITS.affiliation,
        );
      if (affiliations.length) author.affiliations = affiliations;
      const orcid = str(a.orcid);
      if (isValidOrcidUri(orcid)) author.orcid = orcid;
      return [author];
    });
}

// P2: map OJS keywords (may be flat string or array by locale)
function mapKeywords(keywordData: unknown): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  const kw = record(keywordData);
  for (const [locale, value] of Object.entries(kw).slice(0, LIMITS.locales)) {
    // A source string is one keyword; splitting it would invent structure.
    const values =
      typeof value === "string" ? [value] : Array.isArray(value) ? value : [];
    const bounded = values
      .filter(
        (x): x is string =>
          typeof x === "string" && x.length > 0 && x.length <= LIMITS.keyword,
      )
      .slice(0, LIMITS.keywords);
    if (bounded.length) result[locale] = [...new Set(bounded)];
  }
  return result;
}

// P2: map publication identifiers (DOI, etc.)
function mapIdentifiers(pub: Row): PublicIdentifier[] {
  const ids: PublicIdentifier[] = [];
  const doi = normalizeDoi(pub.doi);
  if (doi) ids.push({ type: "doi", value: doi });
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
