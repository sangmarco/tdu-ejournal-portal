import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  htmlToPlainText,
  metadataDescription,
  portalOrigin,
  portalUrl,
} from "./metadata";

const originalEnv = { ...process.env };
afterEach(() => {
  process.env = { ...originalEnv };
});

test("abstract HTML becomes readable plain text and decodes safe entities", () => {
  assert.equal(
    htmlToPlainText(
      "<p>Nghiên cứu <strong>AI</strong> &amp; RAG.</p><p>Dòng hai&nbsp;xong.</p>",
    ),
    "Nghiên cứu AI & RAG.\nDòng hai xong.",
  );
});

test("abstract conversion removes executable content and never preserves raw tags", () => {
  const text = htmlToPlainText(
    '<img src=x onerror=alert(1)><script>alert("xss")</script><p>Hello &lt;b&gt;</p>',
  );
  assert.equal(text, "Hello <b>");
  assert.doesNotMatch(text, /script|onerror|<p>/i);
});

test("metadata description is plain text, bounded, and optional when empty", () => {
  assert.equal(
    metadataDescription("<p>Hello <em>world</em></p>"),
    "Hello world",
  );
  assert.equal(metadataDescription("<br>"), undefined);
  assert.ok(
    (metadataDescription(`<p>${"x".repeat(200)}</p>`)?.length ?? 0) <= 160,
  );
});

test("portal URLs use the approved configured origin", () => {
  process.env.NEXT_PUBLIC_SITE_URL =
    "https://journals.example.edu.vn/ignored/path";
  assert.equal(portalOrigin(), "https://journals.example.edu.vn");
  assert.equal(
    portalUrl("/vi/journals/sample/articles/1"),
    "https://journals.example.edu.vn/vi/journals/sample/articles/1",
  );
  assert.throws(() => portalUrl("//evil.example/article"));
});

test("localhost fallback is development-only and production requires configuration", () => {
  delete process.env.NEXT_PUBLIC_SITE_URL;
  Object.assign(process.env, { NODE_ENV: "development" });
  assert.equal(portalOrigin(), "http://localhost:3000");
  Object.assign(process.env, { NODE_ENV: "production" });
  assert.throws(() => portalOrigin(), /required in production/);
});
