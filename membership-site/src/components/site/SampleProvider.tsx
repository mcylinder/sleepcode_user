'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { FEATURED_FREE_SESSION, mediaVoiceId } from '@/lib/catalog';
import { fetchSessionMedia } from '@/lib/authedFetch';
import { buildPlayPlan, buildScript, type SessionManifest } from '@/lib/audio/playPlan';
import { SessionEngine } from '@/lib/audio/SessionEngine';
import { loadPlayerPrefs, engineBalance, prefsPulseWidth } from '@/lib/playerPrefs';

export const SAMPLE_SECONDS = 25;
const SAMPLE_SIZE = 5;
const SAMPLE_FADE = 1.2;

interface SampleState {
  lines: string[];
  ready: boolean;
  playing: boolean;
  toggle: () => Promise<void>;
}

const SampleContext = createContext<SampleState>({ lines: [], ready: false, playing: false, toggle: async () => {} });

export const useSample = () => useContext(SampleContext);

// One short voice + pulse preview of the free session, shared by the hero rings and the
// "A sample" section so both controls drive the same audio.
export default function SampleProvider({ children }: { children: React.ReactNode }) {
  const free = FEATURED_FREE_SESSION;
  const [lines, setLines] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const engineRef = useRef<SessionEngine | null>(null);
  const stopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const readyWaiters = useRef<Array<(ready: boolean) => void>>([]);
  const stopping = useRef(false);
  const playWhenReady = useRef(false);

  const settleReady = (next: boolean) => {
    setReady(next);
    const waiters = readyWaiters.current;
    readyWaiters.current = [];
    waiters.forEach((resolve) => resolve(next));
  };

  useEffect(() => {
    if (!free) return;
    let cancelled = false;
    const engine = new SessionEngine();
    engine.onPlayingChange = (next) => {
      if (!next) stopping.current = false;
      setPlaying(next && !stopping.current);
    };
    engineRef.current = engine;

    (async () => {
      try {
        const prefs = loadPlayerPrefs();
        const voiceId = mediaVoiceId(prefs.voiceId);
        if (!voiceId) {
          if (!cancelled) settleReady(false);
          return;
        }
        const signed = await fetchSessionMedia(free.id, voiceId);
        const fileUrl = (name: string) => `${signed.baseUrl}${encodeURIComponent(name)}?${signed.query}`;
        const response = await fetch(fileUrl('manifest.json'));
        if (!response.ok) {
          if (!cancelled) settleReady(false);
          return;
        }
        const manifest = (await response.json()) as SessionManifest;
        if (!cancelled) {
          setLines(
            conceptsLines(manifest),
          );
        }

        const plan = buildPlayPlan(manifest, fileUrl);
        if (!plan.statementUrls.length) {
          if (!cancelled) settleReady(false);
          return;
        }
        engine.setBalance(engineBalance(prefs.voiceMix));
        engine.setVolume(prefs.volume / 100);
        engine.setRepeat(1);
        engine.setPulseWidth(prefsPulseWidth(prefs));
        await engine.load(plan);
        if (!cancelled) settleReady(true);
      } catch {
        // No sample; the page still works.
        if (!cancelled) settleReady(false);
      }
    })();

    return () => {
      cancelled = true;
      playWhenReady.current = false;
      settleReady(false);
      if (stopTimer.current) clearTimeout(stopTimer.current);
      engine.dispose();
      engineRef.current = null;
    };
  }, [free]);

  const startPlayback = async () => {
    const engine = engineRef.current;
    if (!engine?.ready || stopping.current) return;
    await engine.play();
    if (stopTimer.current) clearTimeout(stopTimer.current);
    stopTimer.current = setTimeout(() => {
      stopping.current = true;
      setPlaying(false);
      engineRef.current?.fadeOutAndStop(SAMPLE_FADE);
    }, SAMPLE_SECONDS * 1000);
  };

  const toggle = async () => {
    const engine = engineRef.current;
    if (!engine || stopping.current) return;
    if (playing || engine.playing) {
      stopping.current = true;
      playWhenReady.current = false;
      setPlaying(false);
      if (stopTimer.current) clearTimeout(stopTimer.current);
      engine.fadeOutAndStop(SAMPLE_FADE);
      return;
    }
    if (!engine.ready) {
      if (playWhenReady.current) {
        playWhenReady.current = false;
        return;
      }
      playWhenReady.current = true;
      const loaded = await new Promise<boolean>((resolve) => {
        readyWaiters.current.push(resolve);
      });
      if (!loaded || !playWhenReady.current) return;
      playWhenReady.current = false;
    }
    await startPlayback();
  };

  return <SampleContext.Provider value={{ lines, ready, playing, toggle }}>{children}</SampleContext.Provider>;
}

function conceptsLines(manifest: SessionManifest): string[] {
  return buildScript(manifest)
    .slice(0, SAMPLE_SIZE)
    .map((c) => c.lines[0]?.text)
    .filter((text): text is string => Boolean(text));
}
