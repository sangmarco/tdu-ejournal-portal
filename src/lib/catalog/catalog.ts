// Portal-only public catalog. Adapters receive normalized projection DTOs, never raw OJS payloads.
export type CatalogArticle = { journalPath: string; id: number; publicationId: number; issueId: number; title: Record<string, string>; authorsString: string; datePublished: string; urlPublished: string };
export type Snapshot = { journal: string; observedAt: number; expiresAt: number; articles: CatalogArticle[] };
export interface CatalogStore {
  // Lease token fences old writers; publish MUST atomically replace a journal, including deletions.
  acquire(journal: string, now: number, leaseMs: number): Promise<string | null>;
  publish(token: string, snapshot: Snapshot, now: number): Promise<void>;
  fail(journal: string, token: string, now: number): Promise<void>;
  purge(journal: string): Promise<void>;
  read(journal: string, now: number): Promise<Snapshot | null>;
}
export const MAX_AGE_MS = 240_000;
export function validateSnapshot(s: Snapshot, now: number) {
  if (!/^[A-Za-z0-9_-]+$/.test(s.journal) || !Number.isFinite(s.observedAt) || !Number.isFinite(s.expiresAt) || s.observedAt > now || s.expiresAt <= now || s.expiresAt - s.observedAt > MAX_AGE_MS || s.expiresAt <= s.observedAt || s.articles.length > 20_000) throw new Error('Invalid catalog snapshot');
  const ids = new Set<number>();
  for (const a of s.articles) {
    if (a.journalPath !== s.journal || !Number.isSafeInteger(a.id) || a.id <= 0 || !Number.isSafeInteger(a.publicationId) || a.publicationId <= 0 || !Number.isSafeInteger(a.issueId) || a.issueId <= 0 || ids.has(a.id)) throw new Error('Invalid catalog identity');
    ids.add(a.id);
  }
}
export type ProjectionSource = (journal: string, signal: AbortSignal) => Promise<CatalogArticle[]>;
export async function synchronize(store: CatalogStore, journal: string, source: ProjectionSource, clock = Date.now) {
  const start = clock();
  const token = await store.acquire(journal, start, 120_000);
  if (!token) return 'skipped' as const;
  try {
    // Source must obey cancellation and independently bound page count/bytes/concurrency.
    const articles = await source(journal, AbortSignal.timeout(90_000));
    const snapshot = { journal, observedAt: start, expiresAt: start + MAX_AGE_MS, articles };
    validateSnapshot(snapshot, clock());
    await store.publish(token, snapshot, clock());
    return 'published' as const;
  } catch {
    await store.fail(journal, token, clock());
    return 'failed' as const;
  }
}
// Deterministic contract/reference adapter ONLY. Not a production persistence choice.
export class MemoryCatalog implements CatalogStore {
  private data = new Map<string, Snapshot>();
  private locks = new Map<string, { token: string; until: number; retry: number; failures: number }>();
  private sequence = 0;
  async acquire(journal: string, now: number, leaseMs: number) {
    const old = this.locks.get(journal);
    if (old && (old.until > now || old.retry > now)) return null;
    const token = String(++this.sequence);
    this.locks.set(journal, { token, until: now + leaseMs, retry: 0, failures: old?.failures || 0 });
    return token;
  }
  async publish(token: string, s: Snapshot, now: number) {
    validateSnapshot(s, now);
    const lock = this.locks.get(s.journal);
    if (!lock || lock.token !== token || lock.until <= now) throw new Error('Lost catalog lease');
    this.data.set(s.journal, structuredClone(s));
    this.locks.delete(s.journal);
  }
  async fail(journal: string, token: string, now: number) {
    const lock = this.locks.get(journal);
    if (lock?.token !== token) return;
    lock.failures++;
    lock.until = 0;
    lock.retry = now + Math.min(120_000, 1000 * 2 ** Math.min(lock.failures, 7));
  }
  async purge(journal: string) {
    this.data.delete(journal);
    // Fence in-flight sync as well; a later explicit reconciliation can repopulate.
    this.locks.delete(journal);
  }
  async read(journal: string, now: number) {
    const s = this.data.get(journal);
    return s && s.observedAt <= now && s.expiresAt > now ? structuredClone(s) : null;
  }
}
