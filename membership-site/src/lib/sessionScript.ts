import { VOICES, type Session } from '@/lib/catalog';
import { signPrefix } from '@/lib/cloudfront';
import { buildScript, type ScriptConcept, type SessionManifest } from '@/lib/audio/playPlan';

const MANIFEST_TTL_SEC = 60 * 60;

/** Prefer Owen for public transcripts so wording matches the default voice. */
function transcriptVoiceId(): string | null {
  return VOICES[0]?.id ?? null;
}

export type SessionScriptResult =
  | { kind: 'ready'; concepts: ScriptConcept[] }
  | { kind: 'empty' }
  | { kind: 'unavailable' };

/** Server-side: sign CloudFront and load manifest.json for a session transcript. */
export async function loadSessionScript(session: Session): Promise<SessionScriptResult> {
  const voiceId = transcriptVoiceId();
  if (!voiceId) return { kind: 'unavailable' };

  try {
    const signed = signPrefix(`session/${voiceId}/${session.id}/`, MANIFEST_TTL_SEC);
    const response = await fetch(`${signed.baseUrl}manifest.json?${signed.query}`, {
      // Revalidate with the page's ISR window.
      next: { revalidate: 3600 },
    });
    if (!response.ok) return { kind: 'empty' };
    const concepts = buildScript((await response.json()) as SessionManifest);
    return concepts.length ? { kind: 'ready', concepts } : { kind: 'empty' };
  } catch {
    return { kind: 'unavailable' };
  }
}

export function transcriptIntro(session: Session): string {
  const lead = session.description.trim().replace(/\.$/, '');
  return `${lead}. Every word spoken in this SleepCode session is written below.`;
}

export interface HabitCareNote {
  text: string;
  phoneLabel: string;
  phoneHref: string;
}

const ALCOHOL_OR_CANNABIS_NOTE: HabitCareNote = {
  text: 'This session isn\u2019t treatment. For free, confidential support in the US, call SAMHSA at',
  phoneLabel: '1-800-662-4357',
  phoneHref: 'tel:+18006624357',
};

const TOBACCO_OR_VAPE_NOTE: HabitCareNote = {
  text: 'This session isn\u2019t treatment. For free quit support in the US, call',
  phoneLabel: '1-800-QUIT-NOW',
  phoneHref: 'tel:+18007848669',
};

const EATING_NOTE: HabitCareNote = {
  text: 'This session isn\u2019t treatment. For eating-disorder support in the US, call the National Alliance for Eating Disorders at',
  phoneLabel: '1-866-662-1235',
  phoneHref: 'tel:+18666621235',
};

/** Habit sessions that need a care line pointing to real support. */
export function habitCareNote(session: Session): HabitCareNote | null {
  const id = session.id;
  if (id === 'drinking-less' || id.startsWith('clear-mornings') || id === 'cannabis-break') {
    return ALCOHOL_OR_CANNABIS_NOTE;
  }
  if (id.startsWith('smoke-free') || id.startsWith('vape-free')) {
    return TOBACCO_OR_VAPE_NOTE;
  }
  if (id.startsWith('mindful-eating')) {
    return EATING_NOTE;
  }
  return null;
}
