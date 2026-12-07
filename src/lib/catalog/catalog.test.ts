import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MemoryCatalog, synchronize, MAX_AGE_MS, type CatalogArticle } from './catalog';
const article: CatalogArticle = {journalPath:'demo',id:1,publicationId:2,issueId:1,title:{en:'Synthetic'},authorsString:'',datePublished:'2026-01-01',urlPublished:'https://example.org/demo/article/view/1'};
test('expiry is absolute, failure does not renew visibility; replacement removes withdrawals', async () => {
  const store = new MemoryCatalog();
  assert.equal(await synchronize(store,'demo',async()=>[article],()=>1000),'published');
  assert.equal((await store.read('demo',1001))?.articles.length,1);
  assert.equal(await synchronize(store,'demo',async()=>{throw Error('source');},()=>2000),'failed');
  assert.equal(await store.read('demo',1000+MAX_AGE_MS),null);
  await synchronize(store,'demo',async()=>[],()=>300000);
  assert.deepEqual((await store.read('demo',300001))?.articles,[]);
});
test('lock, backoff, purge and stale-writer fencing', async()=> {
  const store=new MemoryCatalog();
  const token=await store.acquire('demo',1000,10000);
  assert.ok(token);
  assert.equal(await store.acquire('demo',1001,10000),null);
  await store.fail('demo',token,1001);
  assert.equal(await store.acquire('demo',1002,10000),null);
  const replacement=await store.acquire('demo',4000,10000);
  assert.ok(replacement);
  await store.purge('demo');
  await assert.rejects(store.publish(replacement,{journal:'demo',observedAt:4000,expiresAt:5000,articles:[article]},4001));
  assert.equal(await store.read('demo',4001),null);
});
test('cross-journal, duplicate and expired snapshots fail closed', async()=> {
  const store=new MemoryCatalog();
  assert.equal(await synchronize(store,'demo',async()=>[{...article,journalPath:'other'}],()=>1000),'failed');
  assert.equal(await store.read('demo',1001),null);
  assert.equal(await synchronize(new MemoryCatalog(),'demo',async()=>[article,article],()=>1000),'failed');
});
