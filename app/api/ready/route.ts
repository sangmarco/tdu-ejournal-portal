import { journals, issueList } from '@/lib/ojs/multiJournal';
import { connection } from 'next/server';
// Operator endpoint: restrict at reverse proxy; no raw errors, URLs or credentials.
export async function GET() {
  await connection();
  const start = performance.now();
  let ready = false;
  try {
    const registry = await journals('vi');
    if (process.env.PORTAL_DATA_MODE && process.env.PORTAL_DATA_MODE !== 'direct') throw new Error('Catalog deployment unavailable');
    if (registry.length) {
      // One journal probe, not a full fan-out. This is dependency reachability, not full acceptance.
      await issueList(registry[0].path, 1);
      ready = true;
    }
  } catch { /* fail closed; never serialize upstream error */ }
  console.info(JSON.stringify({ event: 'portal_readiness', outcome: ready ? 'ok' : 'unavailable', durationMs: Math.round(performance.now() - start) }));
  return Response.json({ status: ready ? 'ready' : 'unavailable' }, { status: ready ? 200 : 503, headers: { 'Cache-Control': 'no-store' } });
}
