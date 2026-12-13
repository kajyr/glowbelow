import { Follower } from './follower';
import type { Rect } from './sparkleField';
import { TUNING } from './tuning';
import type { Vec2 } from './vec';

export type BigfinState = 'hidden' | 'waking' | 'drifting';

/**
 * The bigfin squid, the abyss' floating lamp: it hangs in the dark until a
 * glow reaches it, lights up slowly, then drifts after the squid, always
 * slower than it swims. It never leaves the abyss' own water: the hole is
 * outside that, so while the squid is in another zone it waits below it.
 */
export class Bigfin {
  state: BigfinState = 'hidden';
  /** How lit it is, 0 → 1. */
  glow = 0;
  /** Time left in a happy wave (it waves when found and whenever a glow reaches it). */
  wave = 0;
  private readonly body: Follower;
  private readonly home: Rect;
  private time = 0;
  /** Which side of the squid it keeps to. */
  private side = 1;

  constructor(
    private readonly hide: Vec2,
    private readonly wait: Vec2,
    /** The abyss' water, without the hole. */
    area: Rect,
  ) {
    const B = TUNING.abyss.bigfin;
    this.body = new Follower(hide);
    // Room for its fins and its long arms on every side.
    this.home = { minX: area.minX + B.halfWidth, maxX: area.maxX - B.halfWidth, minY: area.minY + B.arms, maxY: area.maxY - B.fins };
  }

  get pos(): Vec2 {
    return this.body.pos;
  }

  get vel(): Vec2 {
    return this.body.vel;
  }

  /** A continued game where it was already found: awake, lit, waiting below the hole. */
  restore(): void {
    this.state = 'drifting';
    this.glow = 1;
    this.pos.x = this.wait.x;
    this.pos.y = this.wait.y;
  }

  /** A glow reached it. 'found' the first time; afterwards it only waves; null while still waking or waving. */
  pulse(): 'found' | 'wave' | null {
    const B = TUNING.abyss.bigfin;
    if (this.state === 'waking' || this.wave > 0) return null;
    const first = this.state === 'hidden';
    if (first) this.state = 'waking';
    this.wave = first ? B.wakeTime + B.waveTime : B.waveTime;
    return first ? 'found' : 'wave';
  }

  /** `squid` is null while it is in another zone. */
  update(dt: number, squid: Vec2 | null): void {
    const B = TUNING.abyss.bigfin;
    this.time += dt;
    this.wave = Math.max(0, this.wave - dt);
    if (this.state === 'waking') {
      this.glow = Math.min(1, this.glow + dt / B.wakeTime);
      if (this.glow >= 1) this.state = 'drifting';
    }
    if (this.state !== 'drifting') {
      // Hanging almost still.
      this.pos.x = this.hide.x + 0.15 * Math.sin(this.time * 0.4);
      this.pos.y = this.hide.y + 0.12 * Math.sin(this.time * 0.6);
      return;
    }
    this.body.swimTo(this.target(squid), squid ? B.speed : B.waitSpeed, 1.5, dt);
    this.pos.x = Math.min(this.home.maxX, Math.max(this.home.minX, this.pos.x));
    this.pos.y = Math.min(this.home.maxY, Math.max(this.home.minY, this.pos.y));
  }

  /** A little above the squid and to one side, as far as the abyss goes; below the hole while the squid is away. */
  private target(squid: Vec2 | null): Vec2 {
    const B = TUNING.abyss.bigfin;
    if (!squid) return this.wait;
    const { minX, maxX, minY, maxY } = this.home;
    // It stays on the side it is on; next to a wall it takes the other one.
    const off = this.pos.x - squid.x;
    if (Math.abs(off) > 1) this.side = Math.sign(off);
    if (squid.x + this.side * B.beside > maxX || squid.x + this.side * B.beside < minX) this.side = -this.side;
    return { x: Math.min(maxX, Math.max(minX, squid.x + this.side * B.beside)), y: Math.min(maxY, Math.max(minY, squid.y + B.above)) };
  }
}
