"use client";

import { useState } from "react";

export function DevelopmentNoticeButton({
  label,
  message,
}: {
  label: string;
  message: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        aria-describedby={visible ? "submission-development-notice" : undefined}
        onClick={() => setVisible(true)}
        className="inline-flex min-h-12 items-center justify-center rounded-md bg-[#155EEF] px-7 text-base font-semibold text-white shadow-sm transition hover:bg-[#104BC1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
      >
        {label}
      </button>
      {visible && (
        <p
          id="submission-development-notice"
          role="status"
          className="rounded-md border border-[#B9D2FF] bg-[#EEF4FF] px-4 py-3 text-sm font-medium text-[#123B7A]"
        >
          {message}
        </p>
      )}
    </div>
  );
}
