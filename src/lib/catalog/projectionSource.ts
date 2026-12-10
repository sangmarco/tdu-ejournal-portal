import { issueList, listedIssueDetail } from '../ojs/multiJournal';
import type { ProjectionSource } from './catalog';
// Incremental foundation: full per-journal reconciliation, no OAI visibility authority.
// Deliberately small budget; larger archives fail closed until paged sync is designed.
export const projectionSource: ProjectionSource = async (journal, signal) => {
  if (process.env.OJS_PUBLIC_PROJECTION !== 'true') throw new Error('Public projection required');
  signal.throwIfAborted();
  const issues = await issueList(journal, 1);
  if (issues.length > 50) throw new Error('Prototype issue budget exceeded');
  const articles = [];
  for (const issue of issues) {
    signal.throwIfAborted();
    const detail = await listedIssueDetail(journal, issue);
    if (!detail) throw new Error('Projection changed during reconciliation');
    articles.push(...detail.articles.map(a => ({journalPath:a.journalPath,id:a.id,publicationId:a.publicationId,issueId:Number(a.issueId),title:a.title,authorsString:a.authorsString,datePublished:a.datePublished,urlPublished:a.urlPublished})));
    if (articles.length > 20000) throw new Error('Prototype article budget exceeded');
  }
  signal.throwIfAborted();
  return articles;
};
