"use client";
import { useEffect, useState } from "react";

type Access = { available?: boolean; viewerUrl?: string; articleUrl?: string };
export function PdfAccessButton({
  slug,
  articleId,
  articleUrl,
  locale,
  className,
}: {
  slug: string;
  articleId: number;
  articleUrl: string;
  locale: string;
  className: string;
}) {
  const vi = locale === "vi";
  const [available, setAvailable] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "denied">("idle");
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/pdf-access/${encodeURIComponent(slug)}/${articleId}`, {
      cache: "no-store",
      credentials: "omit",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    })
      .then(async (response) =>
        response.ok ? ((await response.json()) as Access) : null,
      )
      .then((body) =>
        setAvailable(body?.available === true && Boolean(body.viewerUrl)),
      )
      .catch(() => {});
    return () => controller.abort();
  }, [slug, articleId]);
  async function openPdf() {
    setState("loading");
    try {
      const response = await fetch(
        `/api/pdf-access/${encodeURIComponent(slug)}/${articleId}`,
        {
          cache: "no-store",
          credentials: "omit",
          headers: { Accept: "application/json" },
        },
      );
      const body = response.ok
        ? ((await response.json()) as {
            available?: boolean;
            viewerUrl?: string;
          })
        : null;
      if (body?.available && body.viewerUrl) {
        window.open(body.viewerUrl, "_blank", "noopener,noreferrer");
        setState("idle");
        return;
      }
    } catch {
      /* Fail closed. */
    }
    setState("denied");
  }
  if (!available && state !== "denied") return null;
  return (
    <div>
      <button
        type="button"
        onClick={openPdf}
        disabled={state === "loading"}
        className={className}
      >
        {state === "loading" ? (vi ? "Đang kiểm tra…" : "Checking…") : "PDF"}
      </button>
      {state === "denied" && (
        <p role="alert" className="mt-2 text-sm leading-5 text-[#9C0000]">
          {vi
            ? "PDF hiện không khả dụng cho truy cập công khai."
            : "The PDF is no longer available for public access."}{" "}
          <a
            href={articleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            {vi ? "Xem bài trên OJS" : "View article on OJS"}
          </a>
        </p>
      )}
    </div>
  );
}
