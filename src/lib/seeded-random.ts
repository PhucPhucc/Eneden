/** One LCG step: returns a value in [0, 1) and the next seed, so game state stays serializable. */
export function nextRandom(seed: number): [value: number, next: number] {
  const next = (Math.imul(seed >>> 0, 1664525) + 1013904223) >>> 0;
  return [next / 4294967296, next];
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 4294967296) >>> 0;
}
