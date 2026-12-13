import { describe, expect, test } from 'vitest';
import { glowShown, newFallback, stepFallback, type FallbackState } from './glowFallback';
import type { GlowMode } from './settings';

/** Runs `seconds` of frames at `fps`. */
function run(s: FallbackState, fps: number, seconds: number, o: { playing?: boolean; mode?: GlowMode } = {}): FallbackState {
  for (let i = 0; i < fps * seconds; i++) s = stepFallback(s, { frameTime: 1 / fps, playing: o.playing ?? true, mode: o.mode ?? 'auto' });
  return s;
}

describe('glow fallback', () => {
  test('a few seconds of slow play switch the glow off, not a moment', () => {
    expect(run(newFallback(), 50, 2.5).off).toBe(false);
    expect(run(newFallback(), 50, 5).off).toBe(true);
  });

  test('smooth play never does', () => {
    expect(run(newFallback(), 58, 60).off).toBe(false);
    expect(run(newFallback(), 120, 60).off).toBe(false);
  });

  test('slow frames outside play do not count', () => {
    expect(run(newFallback(), 20, 30, { playing: false }).off).toBe(false);
  });

  test('long hiccups are ignored', () => {
    let s = newFallback();
    for (let i = 0; i < 100; i++) s = stepFallback(s, { frameTime: 0.5, playing: true, mode: 'auto' });
    expect(s).toEqual(newFallback());
  });

  test('once off, it stays off for the session', () => {
    expect(run(run(newFallback(), 40, 6), 60, 60).off).toBe(true);
  });

  test('a choice made by hand is never overruled', () => {
    const slow = run(newFallback(), 30, 30, { mode: 'on' });
    expect(slow.off).toBe(false);
    expect(glowShown('on', { ...slow, off: true })).toBe(true);
    expect(glowShown('off', newFallback())).toBe(false);
    expect(glowShown('auto', newFallback())).toBe(true);
    expect(glowShown('auto', { ...slow, off: true })).toBe(false);
  });
});
