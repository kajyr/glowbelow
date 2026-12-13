import { describe, expect, test } from 'vitest';
import { lightCircles, swarmRadius, type Company } from './abyssLight';
import { TUNING } from './tuning';

const alone: Company = { squid: { x: 5, y: -20 }, dumbo: null, swarm: null, bigfin: null };
const all: Company = { squid: { x: 5, y: -20 }, dumbo: { x: 3, y: -19.5 }, swarm: { x: 3, y: -20.4, groups: 5 }, bigfin: { x: 8, y: -16, glow: 1 } };

describe('circles of light in the abyss', () => {
  test('outside the abyss the friends give none, and the squid keeps its usual light', () => {
    expect(lightCircles(0, 0.5, all)).toEqual([{ owner: 'squid', x: 5, y: -20, radius: 2.8, strength: 0.4 }]);
  });

  test('every friend with the squid adds its own', () => {
    expect(lightCircles(1, 0, alone).map((c) => c.owner)).toEqual(['squid']);
    expect(lightCircles(1, 0, all).map((c) => c.owner)).toEqual(['squid', 'dumbo', 'swarm', 'bigfin']);
  });

  test('they fade in smoothly on the way down', () => {
    let last = 0;
    for (let a = 0; a <= 1.001; a += 0.05) {
      const s = lightCircles(a, 0, all).reduce((sum, c) => sum + c.strength, 0);
      expect(s).toBeGreaterThan(last);
      expect(s - last).toBeLessThan(0.5);
      last = s;
    }
  });

  test('the swarm grows with its groups, from clearly smaller than the squid\'s circle to clearly larger', () => {
    for (let n = 2; n <= 5; n++) expect(swarmRadius(n)).toBeGreaterThan(swarmRadius(n - 1));
    expect(swarmRadius(1)).toBeLessThan(TUNING.abyss.squidRadius * 0.75);
    expect(swarmRadius(5)).toBeGreaterThan(TUNING.abyss.squidRadius * 1.25);
  });

  test('the bigfin squid has the largest circle, climbing from its arm tips while it wakes', () => {
    const c = lightCircles(1, 1, all);
    const big = c.find((l) => l.owner === 'bigfin')!;
    for (const l of c) if (l !== big) expect(l.radius).toBeLessThan(big.radius);
    expect(big.y).toBe(-16);
    const waking = lightCircles(1, 1, { ...all, bigfin: { x: 8, y: -16, glow: 0.2 } }).find((l) => l.owner === 'bigfin')!;
    expect(waking.y).toBeLessThan(-19);
    expect(waking.radius).toBeLessThan(big.radius);
    expect(lightCircles(1, 1, { ...all, bigfin: { x: 8, y: -16, glow: 0 } }).some((l) => l.owner === 'bigfin')).toBe(false);
  });

  test('the squid alone can see around itself, also with an empty meter', () => {
    const [squid] = lightCircles(1, 0, alone);
    expect(squid.strength).toBeGreaterThan(0.5);
    expect(squid.radius).toBe(TUNING.abyss.squidRadius);
  });
});
