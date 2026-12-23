"use client";

import { useState } from "react";
import {
  formatAPA,
  formatBibTeX,
  formatRIS,
  CitationData,
} from "@/lib/citation";

interface ArticleActionsProps {
  citation: CitationData;
  locale: string;
}

type CitationFormat = "apa" | "bibtex" | "ris";

const actionClass =
  "text-[12px] font-medium leading-5 text-[#555] underline decoration-[#BDBDBD] underline-offset-4 transition-colors hover:text-[#FB0101] hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FB0101]";

export function ArticleActions({ citation, locale }: ArticleActionsProps) {
  const vi = locale === "vi";
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<CitationFormat>("apa");
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const getCitationText = () => {
    switch (activeTab) {
      case "apa":
        return formatAPA(citation);
      case "bibtex":
        return formatBibTeX(citation);
      case "ris":
        return formatRIS(citation);
    }
  };

  const handleCopyCitation = async () => {
    try {
      await navigator.clipboard.writeText(getCitationText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard unavailable; the citation stays selectable.
    }
  };

  const handleCopyLink = async () => {
    try {
      const url =
        typeof window !== "undefined"
          ? window.location.href
          : citation.url || "";
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2500);
    } catch {
      // Clipboard unavailable; the address bar still holds the URL.
    }
  };

  const handleDownloadFile = () => {
    const ext = activeTab === "bibtex" ? "bib" : "ris";
    const mime =
      activeTab === "bibtex"
        ? "application/x-bibtex"
        : "application/x-research-info-systems";
    const content = getCitationText();
    const blob = new Blob([content], { type: mime });
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = `citation-${citation.year || "article"}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(objectUrl);
  };

  const shareEmailUrl = () => {
    const subject = encodeURIComponent(citation.title);
    const body = encodeURIComponent(
      `${citation.title}\n${citation.authors}\n${citation.journalName}\n\n${citation.url || ""}`,
    );
    return `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <div className="min-w-0">
      <p className="break-words text-base leading-[1.35] text-[#555] [overflow-wrap:anywhere]">
        {formatAPA(citation)}
      </p>

      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        aria-controls="article-citation-panel"
        className="mt-3 flex min-h-[42px] w-full items-center justify-between gap-2 rounded-[5px] border border-[#A7A7A7] bg-white px-3 py-2 text-left text-base leading-6 text-[#555] transition-colors hover:border-[#9C0000] hover:text-[#E30303] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E30303]"
      >
        <span className="min-w-0 break-words [overflow-wrap:anywhere]">
          {vi ? "Thêm các định dạng trích dẫn" : "More citation formats"}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          className={`size-4 shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`}
        >
          <path
            d="m3.5 6 4.5 4 4.5-4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {expanded && (
        <div
          id="article-citation-panel"
          className="mt-3 space-y-3 border-t border-[#E2E2E2] pt-3"
        >
          <div
            role="tablist"
            aria-label={vi ? "Định dạng trích dẫn" : "Citation format"}
            className="flex flex-wrap gap-1"
          >
            {(["apa", "bibtex", "ris"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                id={`citation-tab-${tab}`}
                aria-controls="citation-tabpanel"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={`px-2 py-1 text-[11px] font-semibold uppercase leading-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#E30303] ${
                  activeTab === tab
                    ? "bg-[#E30303] text-white"
                    : "border border-[#D6D6D6] text-[#555] hover:border-[#E30303] hover:text-[#E30303]"
                }`}
              >
                {tab.toUpperCase()}
              </button>
            ))}
          </div>

          <div
            role="tabpanel"
            id="citation-tabpanel"
            aria-labelledby={`citation-tab-${activeTab}`}
            className="border border-[#E2E2E2] bg-[#FBFBFB] p-2 text-[12px] leading-5 text-[#555]"
          >
            {activeTab === "apa" ? (
              <p className="break-words [overflow-wrap:anywhere]">
                {getCitationText()}
              </p>
            ) : (
              <pre className="whitespace-pre-wrap break-words font-mono text-[11px] leading-4 [overflow-wrap:anywhere]">
                {getCitationText()}
              </pre>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <button
              type="button"
              onClick={handleCopyCitation}
              className={actionClass}
            >
              {copied
                ? vi
                  ? "Đã sao chép"
                  : "Copied"
                : vi
                  ? "Sao chép"
                  : "Copy"}
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              aria-label={
                vi ? "Sao chép liên kết bài báo" : "Copy article link"
              }
              className={actionClass}
            >
              {linkCopied
                ? vi
                  ? "Đã sao chép liên kết"
                  : "Link copied"
                : vi
                  ? "Sao chép liên kết"
                  : "Copy link"}
            </button>
            <a
              href={shareEmailUrl()}
              aria-label={
                vi ? "Gửi bài viết qua email" : "Share article via email"
              }
              className={actionClass}
            >
              Email
            </a>
            {activeTab !== "apa" && (
              <button
                type="button"
                onClick={handleDownloadFile}
                className={actionClass}
              >
                {vi
                  ? `Tải .${activeTab === "bibtex" ? "bib" : "ris"}`
                  : `Download .${activeTab === "bibtex" ? "bib" : "ris"}`}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
