'use client';

import Link from 'next/link';
import { markPlayerIntroSeen } from '@/lib/visitFlags';

const TIPS = [
  {
    title: 'Set a length.',
    body: 'Choose how long it runs, up to 10 hours. It stops on its own.',
  },
  {
    title: 'Narrator.',
    body: 'Tap the narrator\u2019s name under the title to pick another voice.',
  },
  {
    title: 'Sound.',
    body: 'Level, mix (voice against pulse) and width of the pulse.',
  },
  {
    title: 'Repetition.',
    body: 'Hear each affirmation once, twice or four times.',
  },
  {
    title: 'Keep it low.',
    body: 'A quiet, comfortable volume is enough.',
  },
  {
    title: 'Go dark.',
    body: 'Night shade blacks out the screen. Tap anywhere to wake it.',
  },
];

// First-visit tips as a centered overlay. Does not block play after dismiss.
export default function PlayerIntro({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;

  const dismiss = () => {
    markPlayerIntroSeen();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-[rgba(6,10,10,0.5)] px-4 pb-8 pt-[max(16px,calc(env(safe-area-inset-top,0px)+12px))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="player-intro-title"
      onClick={dismiss}
    >
      <div
        className="mt-[min(6vh,40px)] w-full max-w-[400px] rounded-[16px] border border-p-chip-border bg-p-sheet px-4 py-4 text-p-fg shadow-[0_24px_60px_-28px_rgba(0,0,0,0.7)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="player-intro-title" className="text-[16px] font-semibold tracking-[-0.01em]">
            Before you start
          </h2>
          <button
            type="button"
            onClick={dismiss}
            className="shrink-0 text-[13px] font-semibold text-p-accent"
          >
            Got it
          </button>
        </div>
        <ul className="mt-3 flex flex-col gap-2.5">
          {TIPS.map((tip) => (
            <li key={tip.title} className="flex flex-col gap-0.5">
              <span className="text-[13px] font-semibold">{tip.title}</span>
              <span className="text-[13px] leading-[1.45] text-p-muted">{tip.body}</span>
            </li>
          ))}
        </ul>
        <Link
          href="/how-to-listen"
          className="mt-3 inline-block text-[13px] font-medium text-p-muted underline underline-offset-4"
        >
          Full listening guide
        </Link>
      </div>
    </div>
  );
}
