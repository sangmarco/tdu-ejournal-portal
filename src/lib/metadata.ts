// Metadata generation for SEO, citation, and JSON-LD schemas.
// Uses only verified public fields from P2 DTOs.
import type { PublicArticle } from './ojs/publicModel';

export interface ScholarlyArticleLD {
  '@context': 'https://schema.org';
  '@type': 'ScholarlyArticle';
  headline: string;
  url: string;
  description?: string;
  author?: Array<{ '@type': 'Person'; name: string; identifier?: string }>;
  datePublished: string;
  keywords?: string;
  isPartOf?: {
    '@type': 'PublicationVolume';
    name?: string;
    volumeNumber?: number;
    issueNumber?: number;
  };
  identifier?: Array<{ '@type': 'PropertyValue'; name: string; value: string }>;
  license?: string;
  inLanguage?: string;
}

// Generate ScholarlyArticle JSON-LD only from verified P2 fields
export function generateScholarlyArticleLD(article: PublicArticle, locale: string): ScholarlyArticleLD {
  const title = article.title[locale] || Object.values(article.title).find(Boolean) || '';
  
  const ld: ScholarlyArticleLD = {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: title,
    url: article.urlPublished,
    datePublished: article.datePublished,
    inLanguage: article.language || locale,
  };

  // Description from abstract only if present
  const abstract = article.abstract[locale] || article.abstract[locale === 'vi' ? 'en' : 'vi'];
  if (abstract) {
    ld.description = sanitizeText(abstract);
  }

  // Authors with ORCID URIs as identifiers (no OAuth, no email)
  if (article.authors.length > 0) {
    ld.author = article.authors.map(a => {
      const author: { '@type': 'Person'; name: string; identifier?: string } = {
        '@type': 'Person',
        name: a.displayName,
      };
      if (a.orcid && a.orcidVerified) {
        author.identifier = a.orcid;
      }
      return author;
    });
  }

  // Keywords only if present
  const keywords = article.keywords[locale] || article.keywords[locale === 'vi' ? 'en' : 'vi'];
  if (keywords && keywords.length > 0) {
    ld.keywords = keywords.join(', ');
  }

  // Identifiers: DOI, ISSN (compact representation)
  if (article.identifiers.length > 0) {
    ld.identifier = article.identifiers.map(id => ({
      '@type': 'PropertyValue',
      name: id.type.toUpperCase(),
      value: id.value,
    }));
  }

  // License URL only if valid
  if (article.license?.url) {
    ld.license = article.license.url;
  }

  return ld;
}

// Sanitize text for use in meta tags and JSON-LD
export function sanitizeText(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/[<>"]/g, '')
    .trim()
    .substring(0, 160);
}

// Generate citation meta tags (OpenGraph, Dublin Core, citation_* formats)
export function generateCitationMeta(article: PublicArticle, locale: string) {
  const title = article.title[locale] || Object.values(article.title).find(Boolean) || '';
  const abstract = article.abstract[locale] || article.abstract[locale === 'vi' ? 'en' : 'vi'];
  
  const tags: Array<{ name: string; content: string }> = [];

  // OpenGraph
  tags.push({ name: 'og:type', content: 'article' });
  tags.push({ name: 'og:title', content: title });
  tags.push({ name: 'og:url', content: article.urlPublished });
  if (abstract) tags.push({ name: 'og:description', content: sanitizeText(abstract) });

  // Citation meta tags (Google Scholar, Zotero, Mendeley)
  tags.push({ name: 'citation_title', content: title });
  tags.push({ name: 'citation_publication_date', content: article.datePublished });
  tags.push({ name: 'citation_online_date', content: article.datePublished });

  // Authors (only as strings, no internal structures)
  for (const author of article.authors) {
    tags.push({ name: 'citation_author', content: author.displayName });
  }

  // DOI
  const doi = article.identifiers.find(id => id.type === 'doi');
  if (doi) {
    tags.push({ name: 'citation_doi', content: doi.value });
  }

  // Language
  if (article.language) {
    tags.push({ name: 'citation_language', content: article.language });
  }

  // Keywords
  const keywords = article.keywords[locale] || article.keywords[locale === 'vi' ? 'en' : 'vi'];
  if (keywords && keywords.length > 0) {
    tags.push({ name: 'citation_keywords', content: keywords.join('; ') });
  }

  return tags;
}

// Generate canonical and hreflang links
export function generateAlternateLinks(
  article: PublicArticle,
  currentLocale: string,
  otherLocales: string[] = []
) {
  const links: Array<{ rel: string; href: string; hrefLang?: string }> = [
    { rel: 'canonical', href: article.urlPublished },
  ];

  // hreflang for other locales (use same URL if language not available)
  for (const locale of otherLocales) {
    if (locale !== currentLocale) {
      links.push({
        rel: 'alternate',
        href: article.urlPublished,
        hrefLang: locale,
      });
    }
  }

  // x-default for undefined locale
  if (otherLocales.length > 0) {
    links.push({
      rel: 'alternate',
      href: article.urlPublished,
      hrefLang: 'x-default',
    });
  }

  return links;
}
