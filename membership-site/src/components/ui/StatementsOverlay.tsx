'use client';

import { useEffect } from 'react';

const num = (n: number) => String(n).padStart(2, '0');

export type TranscriptLine = {
  key: string;
  text: string;
  title?: string;
};

// In-player affirmations in the order they play (Focus↔Immersion slice).
// Esc, Close, or a tap outside dismisses; audio keeps playing.
export default function StatementsOverlay({
  open,
  onClose,
  title,
  subtitle,
  lines,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  lines: TranscriptLine[];
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-center bg-[rgba(4,7,7,0.9)] px-4 pt-[calc(16px+env(safe-area-inset-top,0px))] pb-[calc(16px+env(safe-area-inset-bottom,0px))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="statements-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-full w-full max-w-[560px] flex-col text-p-fg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 pt-2">
          <h2 id="statements-title" className="flex flex-col gap-1 pt-[6px]">
            <span className="text-[20px] font-semibold tracking-[-0.015em]">{title}</span>
            {subtitle && <span className="text-[12px] uppercase tracking-[0.1em] text-p-muted">{subtitle}</span>}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] shrink-0 rounded-full border border-p-chip-border px-4 text-[14px] font-medium"
          >
            Close
          </button>
        </div>

        <ol className="flex-1 overflow-y-auto overscroll-contain pb-6">
          {lines.map((line, i) => (
            <li
              key={line.key}
              className="grid grid-cols-[28px_1fr] gap-3 border-t border-[rgba(255,255,255,0.08)] py-4"
            >
              <span className="pt-[3px] font-mono text-[12px] text-p-muted">{num(i + 1)}</span>
              <div className="flex flex-col gap-[6px]">
                {line.title ? (
                  <span className="text-[12px] font-semibold text-p-muted">{line.title}</span>
                ) : null}
                <p className="text-[16px] leading-[1.55]">{line.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
