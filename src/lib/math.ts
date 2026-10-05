export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function clamp01(value: number) {
  return clamp(value, 0, 1);
}

export function lerp(start: number, end: number, t: number) {
  return start + (end - start) * t;
}

/** Hermite ease between `edge0` and `edge1`, matching GLSL `smoothstep`. */
export function smoothstep(edge0: number, edge1: number, value: number) {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}
