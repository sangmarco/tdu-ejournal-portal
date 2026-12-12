import { randomUUID } from 'node:crypto';
import { validateSnapshot, type Snapshot, type CatalogStore, type CatalogArticle } from './catalog';
// Inject a dedicated pg-compatible connection; transaction callback MUST pin one connection.
export interface SqlConnection { query<T>(sql: string, values?: unknown[]): Promise<{ rows: T[] }> }
export interface SqlDatabase extends SqlConnection { transaction<T>(run: (connection: SqlConnection) => Promise<T>): Promise<T> }
export class PostgresCatalog implements CatalogStore {
  constructor(private db: SqlDatabase) {}
  async acquire(journal: string, now: number, leaseMs: number) {
    const token = randomUUID();
    const result = await this.db.query<{ token: string }>(`INSERT INTO portal_catalog.journal(path,token,lease_until) VALUES($1,$2,$3)
      ON CONFLICT(path) DO UPDATE SET token=$2,lease_until=$3
      WHERE (portal_catalog.journal.lease_until IS NULL OR portal_catalog.journal.lease_until <= $4)
      AND (portal_catalog.journal.retry_after IS NULL OR portal_catalog.journal.retry_after <= $4) RETURNING token`, [journal, token, new Date(now + leaseMs), new Date(now)]);
    return result.rows[0]?.token || null;
  }
  async publish(token: string, s: Snapshot, now: number) {
    validateSnapshot(s, now);
    await this.db.transaction(async db => {
      const lock = await db.query(`SELECT path FROM portal_catalog.journal WHERE path=$1 AND token=$2 AND lease_until>$3 FOR UPDATE`, [s.journal, token, new Date(now)]);
      if (!lock.rows.length) throw new Error('Lost catalog lease');
      await db.query('DELETE FROM portal_catalog.article WHERE journal=$1', [s.journal]);
      // Bounded chunks, atomic replacement. Omitted records are withdrawn, not merged back.
      for (let i = 0; i < s.articles.length; i += 100) {
        const batch = s.articles.slice(i, i + 100).map(a => ({ id: a.id, publication: a.publicationId, payload: a, text: Object.values(a.title).join(' ') + ' ' + a.authorsString }));
        await db.query(`INSERT INTO portal_catalog.article(journal,id,publication_id,payload,search_document)
          SELECT $1,x.id,x.publication,x.payload,to_tsvector('simple',x.text)
          FROM jsonb_to_recordset($2::jsonb) AS x(id bigint,publication bigint,payload jsonb,text text)`, [s.journal, JSON.stringify(batch)]);
      }
      await db.query(`UPDATE portal_catalog.journal SET observed_at=$2,expires_at=$3,token=NULL,lease_until=NULL,retry_after=NULL,failures=0 WHERE path=$1`, [s.journal, new Date(s.observedAt), new Date(s.expiresAt)]);
    });
  }
  async fail(journal: string, token: string, now: number) {
    await this.db.query(`UPDATE portal_catalog.journal SET lease_until=NULL,failures=LEAST(failures+1,7),retry_after=$3::timestamptz + make_interval(secs => LEAST(120, power(2,LEAST(failures+1,7)))::int) WHERE path=$1 AND token=$2`, [journal, token, new Date(now)]);
  }
  async purge(journal: string) {
    await this.db.transaction(async db => {
      await db.query('UPDATE portal_catalog.journal SET token=NULL,lease_until=NULL,expires_at=NULL WHERE path=$1', [journal]);
      await db.query('DELETE FROM portal_catalog.article WHERE journal=$1', [journal]);
    });
  }
  async read(journal: string, now: number): Promise<Snapshot | null> {
    const r = await this.db.query<{ observed: number; expires: number; articles: CatalogArticle[] }>(`SELECT extract(epoch from j.observed_at)*1000 AS observed, extract(epoch from j.expires_at)*1000 AS expires,
      COALESCE(jsonb_agg(a.payload) FILTER (WHERE a.id IS NOT NULL),'[]'::jsonb) AS articles
      FROM portal_catalog.journal j LEFT JOIN portal_catalog.article a ON a.journal=j.path
      WHERE j.path=$1 AND j.observed_at <= $2 AND j.expires_at>$2 GROUP BY j.path`, [journal, new Date(now)]);
    const row = r.rows[0];
    return row ? { journal, observedAt: Number(row.observed), expiresAt: Number(row.expires), articles: row.articles } : null;
  }
  async search(approved: string[], query: string, now: number, offset = 0) {
    if (query.length > 200 || approved.length > 150 || !Number.isSafeInteger(offset) || offset < 0 || offset > 1000) throw new Error('Search limits exceeded');
    return (await this.db.query<{ payload: CatalogArticle }>(`SELECT a.payload FROM portal_catalog.article a JOIN portal_catalog.journal j ON j.path=a.journal
      WHERE j.path=ANY($1::text[]) AND j.observed_at <= $2 AND j.expires_at>$2
      AND a.search_document @@ plainto_tsquery('simple',$3) ORDER BY a.journal,a.id LIMIT 20 OFFSET $4`, [approved, new Date(now), query, offset])).rows.map(r => r.payload);
  }
}
