import { describe, expect, test } from 'vitest';
import { viewFloor } from './viewFloor';

const hole = { x0: 10, x1: 17 };
const at = (x: number, y: number) => viewFloor({ x, y }, hole, -1.2, -42);

describe('the lowest view', () => {
  test('rests on the seabed all over home, also low beside the hole', () => {
    expect(at(40, 0.6)).toBe(-1.2);
    expect(at(13, 6)).toBe(-1.2);
    expect(at(21, 0.6)).toBe(-1.2);
  });

  test('lowers steadily down the hole until the whole abyss may show', () => {
    let last = at(13, 3);
    for (let y = 2.9; y > -40; y -= 0.1) {
      const v = at(13, y);
      expect(v).toBeLessThanOrEqual(last);
      expect(last - v).toBeLessThan(0.3);
      last = v;
    }
    expect(last).toBe(-42);
  });

  test('never holds the squid off the screen on the way down', () => {
    for (let y = 2; y > -40; y -= 0.5) expect(at(13, y)).toBeLessThan(y - 1);
  });

  test('anywhere in the abyss, it is the abyss that counts', () => {
    expect(at(60, -30)).toBe(-42);
  });
});
