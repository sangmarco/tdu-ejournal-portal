import assert from "node:assert/strict";
import test from "node:test";
import { pickLocalizedSubjects, pickLocalizedText } from "./localized";

test("abstract picks only the requested language when both exist", () => {
  const abstract = { vi: "Tóm tắt tiếng Việt.", en: "English abstract." };
  assert.deepEqual(pickLocalizedText(abstract, "vi"), {
    lang: "vi",
    text: "Tóm tắt tiếng Việt.",
  });
  assert.deepEqual(pickLocalizedText(abstract, "en"), {
    lang: "en",
    text: "English abstract.",
  });
});

test("abstract accepts OJS locale keys and ignores empty values", () => {
  assert.deepEqual(pickLocalizedText({ vi_VN: "Nội dung", en_US: "" }, "vi"), {
    lang: "vi-VN",
    text: "Nội dung",
  });
  assert.deepEqual(pickLocalizedText({ vi_VN: "", en_US: "Content" }, "en"), {
    lang: "en-US",
    text: "Content",
  });
});

test("abstract falls back to another language only when requested one is missing", () => {
  assert.deepEqual(pickLocalizedText({ en: "Content" }, "vi"), {
    lang: "en",
    text: "Content",
  });
  assert.equal(pickLocalizedText({ vi: "   " }, "vi"), null);
});

test("subjects keep only the requested language and deduplicate", () => {
  const subjects = [
    { value: "Từ khóa Việt", lang: "vi" },
    { value: "English keyword", lang: "en" },
    { value: "Từ khóa Việt", lang: "vi_VN" },
  ];
  assert.deepEqual(pickLocalizedSubjects(subjects, "vi"), ["Từ khóa Việt"]);
  assert.deepEqual(pickLocalizedSubjects(subjects, "en"), ["English keyword"]);
});

test("subjects accept hyphenated locales and untagged fallback without mixing languages", () => {
  assert.deepEqual(
    pickLocalizedSubjects([{ value: "Keyword", lang: "en-US" }], "en"),
    ["Keyword"],
  );
  assert.deepEqual(
    pickLocalizedSubjects(
      [{ value: "Không nhãn" }, { value: "English", lang: "en" }],
      "vi",
    ),
    ["Không nhãn"],
  );
  assert.deepEqual(
    pickLocalizedSubjects([{ value: "English", lang: "en" }], "vi"),
    [],
  );
});
