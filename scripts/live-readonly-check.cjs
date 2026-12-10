/* eslint-disable @typescript-eslint/no-require-imports -- Node read-only verification utility. */
require('@next/env').loadEnvConfig(process.cwd());

(async () => {
  const base = process.env.OJS_BASE_URL;
  const journals = (process.env.OJS_PUBLIC_JOURNALS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!base || !journals.length || journals.some(s => !/^[a-zA-Z0-9_-]+$/.test(s))) {
    console.log('BLOCKED: public base/registry missing or invalid');
    process.exitCode = 2;
    return;
  }
  const urlBase = new URL(base);
  if (urlBase.username || urlBase.password || urlBase.search || urlBase.hash) throw Error('Unsafe public base');
  let blocked = 0, failed = 0;
  for (let index = 0; index < journals.length; index++) {
    const root = `${base.replace(/\/$/, '')}/${journals[index]}`;
    const locale = process.env.OJS_OAI_LOCALE;
    const oaiPath = locale && /^[a-zA-Z_-]+$/.test(locale) ? `/${locale}/oai` : '/oai';
    for (const [label, path, expected] of [
      ['projection list', '/api/v1/publicPublications/issues', 200],
      ['malformed issue', '/api/v1/publicPublications/issues/abc', 404],
      ['invalid pagination', '/api/v1/publicPublications/issues?count=invalid', 400],
      ['OAI Identify', `${oaiPath}?verb=Identify`, 200],
    ]) {
      try {
        const response = await fetch(root + path, { redirect: 'manual', signal: AbortSignal.timeout(8000), headers: { Accept: label.startsWith('OAI') ? 'application/xml' : 'application/json' } });
        await response.body?.cancel();
        const ok = response.status === expected;
        if (!ok) failed++;
        console.log(`${ok ? 'PASS' : 'FAIL'} journal-${index + 1} ${label}: HTTP ${response.status}, expected ${expected} (reachability/status only)`);
      } catch {
        blocked++;
        console.log(`BLOCKED journal-${index + 1} ${label}: network unavailable/timeout`);
      }
    }
  }
  console.log('NOT RUN: withdrawal/current-publication switch/restricted/disabled/unapproved/private galley; requires approved existing fixtures and separate live content acceptance. No writes or credentials used.');
  process.exitCode = failed ? 1 : blocked ? 2 : 0;
})();
