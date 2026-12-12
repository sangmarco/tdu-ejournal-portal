// Synthetic in-process reference benchmark. No HTTP, DB or OJS traffic; NOT an SLA test.
import { MemoryCatalog, synchronize } from '../src/lib/catalog/catalog';
const store = new MemoryCatalog();
async function main() {
  const start = performance.now();
  for (let j=0;j<150;j++) {
    const journal=`fixture${j}`;
    await synchronize(store,journal,async()=>Array.from({length:1000},(_,i)=>({journalPath:journal,id:i+1,publicationId:i+1,issueId:1,title:{en:`Synthetic ${i}`},authorsString:'Fixture',datePublished:'2026-01-01',urlPublished:`https://example.org/${journal}/article/view/${i+1}`})));
  }
  const populated = performance.now();
  const samples=[];
  for(let i=0;i<500;i++) {
    const t=performance.now();
    const snapshot=await store.read(`fixture${i%150}`,Date.now());
    if(snapshot?.articles.length!==1000) throw Error('Unexpected reference result');
    samples.push(performance.now()-t);
  }
  samples.sort((a,b)=>a-b);
  console.log(JSON.stringify({kind:'synthetic-memory-only',records:150000,reads:500,populateMs:Math.round(populated-start),readTotalMs:Math.round(performance.now()-populated),readP95Ms:samples[474],httpRpsVerified:false,postgresVerified:false}));
}
void main();
