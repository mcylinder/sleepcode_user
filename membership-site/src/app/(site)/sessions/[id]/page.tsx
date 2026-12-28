import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  SESSIONS,
  findSession,
  needsMembership,
  relatedSessions,
  scriptHref,
  sessionLabel,
  sessionSubtitle,
} from '@/lib/catalog';
import { PRICES } from '@/lib/membership';
import { habitCareNote, loadSessionScript, transcriptIntro } from '@/lib/sessionScript';
import { pageMeta } from '@/lib/site';
import PlayLink from '@/components/ui/PlayLink';

export const revalidate = 3600;

export function generateStaticParams() {
  return SESSIONS.map((session) => ({ id: session.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const session = findSession((await params).id);
  if (!session) return {};
  const title = `${sessionLabel(session)} · Transcript`;
  return pageMeta(title, transcriptIntro(session));
}

const num = (n: number) => String(n).padStart(2, '0');

function SessionActions({ session, paid }: { session: NonNullable<ReturnType<typeof findSession>>; paid: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-4">
        {paid ? (
          <Link href="/pricing" className="sc-btn">
            Get SleepCode+
          </Link>
        ) : (
          <PlayLink session={session} className="sc-btn">
            Hear this session
          </PlayLink>
        )}
        {paid ? (
          <span className="text-[15px] text-ink-muted">
            {PRICES.month.amount} a month or {PRICES.year.amount} a year
          </span>
        ) : null}
      </div>
      <p className="text-[15px] text-ink-muted">You choose the length. It starts at two hours.</p>
    </div>
  );
}

export default async function SessionTranscriptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = findSession((await params).id);
  if (!session) notFound();

  const script = await loadSessionScript(session);
  const careNote = habitCareNote(session);
  const related = relatedSessions(session);
  const paid = needsMembership(session);

  return (
    <div className="sc-px mx-auto flex w-full max-w-[720px] flex-col gap-8 pb-[var(--pad-section)] pt-[clamp(28px,5vw,72px)]">
      <div className="flex flex-col gap-3">
        <span className="sc-eyebrow">{sessionSubtitle(session)}</span>
        <h1 className="sc-h-page">{session.title}</h1>
        <p className="sc-lead">{transcriptIntro(session)}</p>
      </div>

      <SessionActions session={session} paid={paid} />

      {script.kind === 'ready' ? (
        <ol className="flex flex-col">
          {script.concepts.map((concept, i) => (
            <li
              key={concept.id}
              className="grid grid-cols-[30px_1fr] gap-[14px] border-t border-hairline py-[18px]"
            >
              <span className="pt-[3px] font-mono text-[12px] text-ink-muted">{num(i + 1)}</span>
              <div className="flex flex-col gap-[6px]">
                {concept.title && (
                  <span className="text-[13px] font-semibold text-ink-muted">{concept.title}</span>
                )}
                {concept.lines.map((line) => (
                  <p key={line.variantId} className="text-[17px] leading-[1.55] text-ink">
                    {line.text}
                  </p>
                ))}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="border-t border-hairline py-[18px] text-[15px] text-ink-muted">
          {script.kind === 'empty'
            ? 'The transcript for this session will appear here soon.'
            : 'This transcript couldn\u2019t be loaded right now.'}
        </p>
      )}

      {related.length > 0 && (
        <section className="flex flex-col gap-3 border-t border-hairline pt-6" aria-labelledby="related-sessions">
          <h2 id="related-sessions" className="text-[18px] font-semibold">
            More in {session.theme}
          </h2>
          <ul className="flex flex-col">
            {related.map((item) => (
              <li key={item.id} className="border-t border-hairline">
                <Link href={scriptHref(item)} className="flex flex-col gap-1 py-[14px]">
                  <span className="text-[16px] font-semibold">{item.title}</span>
                  {item.description ? (
                    <span className="text-[14px] leading-[1.5] text-ink-muted">{item.description}</span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {careNote && (
        <p className="border-t border-hairline pt-[18px] text-[14px] leading-[1.6] text-ink-muted">
          <span className="font-semibold text-ink-body">A note on care. </span>
          {careNote.text}{' '}
          <a href={careNote.phoneHref} className="sc-link">
            {careNote.phoneLabel}
          </a>
          . If you are in crisis, call or text{' '}
          <a href="tel:988" className="sc-link">
            988
          </a>
          .
        </p>
      )}

      <SessionActions session={session} paid={paid} />
    </div>
  );
}
