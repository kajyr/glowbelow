import { describe, expect, test } from 'vitest';
import { Bigfin } from './bigfin';
import { TUNING } from './tuning';

const DT = 1 / 60;
const B = TUNING.abyss.bigfin;
const area = { minX: 20, maxX: 84, minY: -41, maxY: -8 };
const wait = { x: 50, y: -15 };
const make = () => new Bigfin({ x: 30, y: -25 }, wait, area);
const run = (b: Bigfin, seconds: number, squid: { x: number; y: number } | null, each = () => {}) => {
  for (let t = 0; t < seconds; t += DT) {
    b.update(DT, squid);
    each();
  }
};

describe('the bigfin squid', () => {
  test('hangs still in the dark until a glow reaches it, found once', () => {
    const b = make();
    run(b, 20, { x: 40, y: -25 });
    expect(b.state).toBe('hidden');
    expect(b.glow).toBe(0);
    expect(Math.hypot(b.pos.x - 30, b.pos.y + 25)).toBeLessThan(0.3);
    expect(b.pulse()).toBe('found');
    expect(b.pulse()).toBeNull();
    run(b, B.wakeTime + B.waveTime + 0.5, { x: 33, y: -27 });
    expect(b.state).toBe('drifting');
    expect(b.pulse()).toBe('wave');
  });

  test('lights up gently, never all at once', () => {
    const b = make();
    b.pulse();
    let last = 0;
    run(b, B.wakeTime, null, () => {
      expect(b.glow - last).toBeLessThan(0.02);
      last = b.glow;
    });
    expect(b.glow).toBeGreaterThan(0.95);
  });

  test('drifts after the squid, slower than it swims, and arrives above and beside it', () => {
    const b = make();
    b.restore();
    const squid = { x: 70, y: -30 };
    run(b, 40, squid, () => expect(Math.hypot(b.vel.x, b.vel.y)).toBeLessThanOrEqual(B.speed + 1e-6));
    expect(B.speed).toBeLessThan(TUNING.squid.topSpeed / 2);
    expect(Math.abs(b.pos.x - squid.x)).toBeCloseTo(B.beside, 0);
    expect(b.pos.y - squid.y).toBeCloseTo(B.above, 0);
  });

  test('never leaves the abyss or enters the hole, wherever the squid goes', () => {
    const b = make();
    b.restore();
    for (const squid of [{ x: 50, y: -9 }, { x: 21, y: -40 }, { x: 83, y: -40 }, { x: 83, y: -9 }, null]) {
      run(b, 45, squid, () => {
        // Its whole height and width stay inside, arms included.
        expect(b.pos.y + B.fins).toBeLessThanOrEqual(area.maxY + 1e-6);
        expect(b.pos.y - B.arms).toBeGreaterThanOrEqual(area.minY - 1e-6);
        expect(b.pos.x - B.halfWidth).toBeGreaterThanOrEqual(area.minX - 1e-6);
        expect(b.pos.x + B.halfWidth).toBeLessThanOrEqual(area.maxX + 1e-6);
      });
    }
  });

  test('waits below the hole while the squid is away, still lit, and follows again when it returns', () => {
    const b = make();
    b.restore();
    run(b, 30, { x: 78, y: -35 });
    run(b, 30, null);
    expect(Math.hypot(b.pos.x - wait.x, b.pos.y - wait.y)).toBeLessThan(0.5);
    expect(b.glow).toBe(1);
    run(b, 20, { x: 60, y: -30 });
    expect(b.pos.y).toBeLessThan(-22);
  });

  test('a continued game starts with it lit below the hole', () => {
    const b = make();
    b.restore();
    expect(b.state).toBe('drifting');
    expect(b.pos).toEqual(wait);
    expect(b.pulse()).toBe('wave');
  });
});
