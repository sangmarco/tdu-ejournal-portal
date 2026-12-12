/* eslint-disable @typescript-eslint/no-require-imports -- Node CommonJS release utility. */
const { execFileSync } = require('node:child_process');
const { readFileSync, writeFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const manifest = {
  schema: 1,
  commit: git('rev-parse', 'HEAD'),
  dirty: Boolean(git('status', '--porcelain', '--untracked-files=normal')),
  lockfileSha256: createHash('sha256').update(readFileSync('package-lock.json')).digest('hex'),
  node: process.version,
  next: require('next/package.json').version,
  buildId: readFileSync('.next/BUILD_ID', 'utf8').trim(),
  createdAt: new Date().toISOString(),
  deploymentApproved: false,
};
writeFileSync('release-manifest.json', JSON.stringify(manifest, null, 2) + '\n');
console.log('Build provenance written; live acceptance and deployment approval remain separate.');
