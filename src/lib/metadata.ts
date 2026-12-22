// Safe helpers for public article metadata. OJS remains the source of publication data.
const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  apos: "'",
  gt: ">",
  lt: "<",
  nbsp: " ",
  quot: '"',
};

/** Convert trusted-or-untrusted rich abstract input to bounded plain text. */
export function htmlToPlainText(value: string, maxLength = 20_000): string {
  const withoutExecutableContent = value
    .replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/\s*(p|div|li|h[1-6])\s*>/gi, "\n")
    .replace(/<[^>]*>/g, " ");
  const decoded = withoutExecutableContent.replace(
    /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,
    (entity, key: string) => {
      if (key[0] === "#") {
        const codePoint =
          key[1]?.toLowerCase() === "x"
            ? Number.parseInt(key.slice(2), 16)
            : Number.parseInt(key.slice(1), 10);
        return Number.isSafeInteger(codePoint) &&
          codePoint > 0 &&
          codePoint <= 0x10ffff
          ? String.fromCodePoint(codePoint)
          : entity;
      }
      return NAMED_ENTITIES[key.toLowerCase()] ?? entity;
    },
  );
  return decoded
    .replace(/\r\n?/g, "\n")
    .replace(/[\t\f\v ]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, maxLength);
}

export function metadataDescription(value: string): string | undefined {
  const text = htmlToPlainText(value, 161);
  if (!text) return undefined;
  return text.length > 160 ? `${text.slice(0, 159).trimEnd()}…` : text;
}

export function portalOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configured) {
    if (process.env.NODE_ENV === "production")
      throw new Error("NEXT_PUBLIC_SITE_URL is required in production");
    return "http://localhost:3000";
  }
  const url = new URL(configured);
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL must be an HTTP(S) origin without credentials, query, or fragment",
    );
  }
  return url.origin;
}

export function portalUrl(pathname: string): string {
  if (!pathname.startsWith("/") || pathname.startsWith("//"))
    throw new Error("Portal URL path must be root-relative");
  return new URL(pathname, `${portalOrigin()}/`).toString();
}
