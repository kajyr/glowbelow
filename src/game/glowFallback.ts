import type { GlowMode } from './settings';
import { TUNING } from './tuning';

/** Frames longer than this are a hiccup (a tab switch, a pause), not a slow device. */
const HICCUP = 0.25;

export interface FallbackState {
  /** Smoothed frame time, in seconds. */
  average: number;
  /** How long play has been too slow. */
  slowFor: number;
  /** The glow was switched off for the rest of the session. */
  off: boolean;
}

export const newFallback = (): FallbackState => ({ average: 1 / 60, slowFor: 0, off: false });

/**
 * Watches the frame time and switches the soft glow off for the session
 * when play stays too slow for a few seconds. Only real play counts (not the
 * title, a pause or an open panel), and only while nobody chose by hand.
 */
export function stepFallback(s: FallbackState, f: { frameTime: number; playing: boolean; mode: GlowMode }): FallbackState {
  if (s.off || f.mode !== 'auto' || !f.playing || f.frameTime > HICCUP) return s;
  const average = s.average + (f.frameTime - s.average) * 0.05;
  const slowFor = average > 1 / TUNING.glow.slowFps ? s.slowFor + f.frameTime : 0;
  return { average, slowFor, off: slowFor > TUNING.glow.slowSeconds };
}

/** Whether the glow shows: a choice made by hand wins, otherwise the fallback decides. */
export const glowShown = (mode: GlowMode, s: FallbackState): boolean => (mode === 'auto' ? !s.off : mode === 'on');
