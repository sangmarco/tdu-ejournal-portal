import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { informationFor, publicInformation, type PublicInformationKind } from './publicInformation';

test('public notices have both locales and never grant unsupported licenses or contacts', () => {
  for (const kind of Object.keys(publicInformation) as PublicInformationKind[]) {
    for (const locale of ['vi', 'en'] as const) {
      const { title, description } = informationFor(kind, locale);
      assert.ok(title && description);
      assert.doesNotMatch(description, /CC BY|Creative Commons|mailto:|@|double-blind|adhere strictly/i);
    }
  }
});
test('contact is informational only, with no inert form or invented contact', () => {
  const source = readFileSync('app/[locale]/contact/ContactContent.tsx', 'utf8');
  assert.match(source, /kind="contact"/);
  assert.doesNotMatch(source, /<form|<input|<textarea|onSubmit|mailto:|@.*\.edu/);
  assert.match(informationFor('contact', 'en').description, /does not collect or send messages/);
});
test('legacy policy routes use source-limited notices instead of policy templates', () => {
  for (const route of ['copyright', 'open-access', 'peer-review', 'author-guidelines', 'privacy', 'terms', 'submissions']) {
    const source = readFileSync(`app/[locale]/${route}/page.tsx`, 'utf8');
    assert.match(source, /<PublicInformation/);
    assert.match(source, /return informationFor/);
    assert.doesNotMatch(source, /dict\[|mailto:|CC BY|double-blind/);
  }
  assert.doesNotMatch(readFileSync('src/components/article/ArticleActions.tsx', 'utf8'), /Creative Commons|CC BY/);
});
