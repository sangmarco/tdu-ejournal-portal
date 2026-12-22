export type LocalizedText = { lang: string; text: string };

const normalizeLang = (value?: string) =>
  (value ?? "").toLowerCase().replace("-", "_");

/**
 * Picks exactly one value for the requested locale so a page never renders the
 * same abstract in several languages. Falls back to another language only when
 * the requested one is missing.
 */
export function pickLocalizedText(
  values: Record<string, string>,
  locale: string,
): LocalizedText | null {
  const preferred = locale === "vi" ? ["vi", "vi_VN"] : ["en", "en_US"];
  for (const key of preferred) {
    const text = values[key];
    if (typeof text === "string" && text.trim())
      return { lang: key.replace("_", "-"), text };
  }
  const fallback = Object.entries(values).find(
    ([, text]) => typeof text === "string" && text.trim(),
  );
  return fallback
    ? { lang: fallback[0].replace("_", "-"), text: fallback[1] }
    : null;
}

/**
 * Keeps only subjects tagged with the requested locale. Untagged subjects are
 * used only when there is no language-tagged match; subjects in another
 * language are never mixed into the current page.
 */
export function pickLocalizedSubjects(
  subjects: readonly { value: string; lang?: string }[],
  locale: string,
): string[] {
  const preferred = new Set(
    locale === "vi" ? ["vi", "vi_vn"] : ["en", "en_us"],
  );
  const matching = subjects.filter(
    (subject) => subject.lang && preferred.has(normalizeLang(subject.lang)),
  );
  const untagged = subjects.filter((subject) => !subject.lang);
  const selected = matching.length ? matching : untagged;
  return [
    ...new Set(selected.map((subject) => subject.value.trim()).filter(Boolean)),
  ];
}
