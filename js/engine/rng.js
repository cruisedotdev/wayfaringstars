// Deterministic RNG (mulberry32). Two flavours:
//  - StateRNG keeps its position inside the save (state.rng) so a reload replays identically.
//  - SeededRNG is a throwaway stream derived from a string key (stable per turn/race, etc.).
import { hashStr } from './util.js';

function step(s) {
  let t = (s + 0x6d2b79f5) >>> 0;
  let r = Math.imul(t ^ (t >>> 15), t | 1);
  r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
  return [t, ((r ^ (r >>> 14)) >>> 0) / 4294967296];
}

class Base {
  int(lo, hi) { return lo + Math.floor(this.next() * (hi - lo + 1)); }
  range(lo, hi) { return lo + this.next() * (hi - lo); }
  chance(p) { return this.next() < p; }
  pick(arr) { return arr[Math.floor(this.next() * arr.length)]; }
  normal(mean = 0, sd = 1) {
    const u = Math.max(1e-9, this.next());
    const v = this.next();
    return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
}

export class StateRNG extends Base {
  constructor(state) { super(); this.state = state; }
  next() {
    const [s, v] = step(this.state.rng >>> 0);
    this.state.rng = s;
    return v;
  }
}

export class SeededRNG extends Base {
  constructor(seed) { super(); this.s = typeof seed === 'string' ? hashStr(seed) : seed >>> 0; }
  next() {
    const [s, v] = step(this.s);
    this.s = s;
    return v;
  }
}
