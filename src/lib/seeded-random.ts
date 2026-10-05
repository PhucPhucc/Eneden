/** One LCG step: returns a value in [0, 1) and the next seed, so game state stays serializable. */
export function nextRandom(seed: number): [value: number, next: number] {
  const next = (Math.imul(seed >>> 0, 1664525) + 1013904223) >>> 0;
  return [next / 4294967296, next];
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 4294967296) >>> 0;
}

/** Stateful wrapper over `nextRandom`; read `seed` afterwards to persist where it stopped. */
export function seededRoller(seed: number) {
  let state = seed;
  return {
    roll() {
      let value: number;
      [value, state] = nextRandom(state);
      return value;
    },
    get seed() {
      return state;
    },
  };
}

/** Mulberry32 seeded from a string hash (FNV-1a): stable per id across renders. */
export function stringSeededRandom(seed: string) {
  let state = 2166136261;
  for (const character of seed) {
    state = Math.imul(state ^ character.charCodeAt(0), 16777619);
  }
  return () => {
    state += 0x6d2b79f5;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stateless hash noise in [0, 1): same inputs give the same value on server and client. */
export function hashNoise(x: number, y = 0) {
  const value = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return value - Math.floor(value);
}
