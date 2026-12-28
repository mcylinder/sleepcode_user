import type { Metadata } from 'next';
import Link from 'next/link';
import ArticleLayout from '@/components/site/ArticleLayout';
import { pageMeta } from '@/lib/site';

export const metadata: Metadata = pageMeta(
  'About',
  'SleepCode is an instrument for everyday habits of mind: plain affirmations over a steady pulse.',
);

const PRINCIPLES = [
  ['As little design as possible.', 'If a screen works without an element, the element doesn\u2019t belong.'],
  ['Honest.', 'No fake progress, no manufactured urgency, no dark patterns.'],
  ['Unobtrusive.', 'The product\u2019s job is to get out of the way, not to be admired.'],
  ['Long-lasting.', 'Choices that won\u2019t look dated in two years over what looks striking today.'],
  ['Thorough down to the last detail.', 'Precision compounds, even when no one can say exactly why.'],
];

export default function AboutPage() {
  return (
    <ArticleLayout
      eyebrow="About"
      title="An instrument, not an appliance."
      dek="SleepCode is supraliminal audio for specific goals."
    >
      <div className="sc-prose">
        <p>
          Most audio for the mind reaches for the same things: soft gradients, a soothing narrator telling you to relax,
          or messages hidden where you can&rsquo;t hear them. But &ldquo;relax&rdquo; is an instruction, and instructions
          get evaluated. Hidden messages ask for trust you can&rsquo;t check.
        </p>
        <p>
          SleepCode works differently. Each session is a sequence of plain, first-person affirmations, spoken by one
          narrator at a time and layered over a steady pulse. You can change the narrator in Settings. Every word is
          audible. You set how much voice you hear, choose how many times each affirmation repeats or how long the
          session runs, and listen whenever you find a quiet moment. SleepCode isn&rsquo;t a sleep aid.
        </p>

        <h2>How we build it</h2>
        <ul>
          {PRINCIPLES.map(([lead, rest]) => (
            <li key={lead}>
              <strong>{lead}</strong> {rest}
            </li>
          ))}
        </ul>

        <p>
          Questions or ideas? <Link href="/contact">Get in touch</Link>.
        </p>
      </div>
    </ArticleLayout>
  );
}
