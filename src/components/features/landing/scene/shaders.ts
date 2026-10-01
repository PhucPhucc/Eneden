/** Sunset palette shared by the sky dome and the water reflection. */
export const SUN_DIRECTION: [number, number, number] = [0.42, 0.06, -1];

export const SKY_GLSL = /* glsl */ `
  uniform vec3 uSunDir;

  vec3 skyColor(vec3 dir) {
    float h = dir.y;
    vec3 horizon = vec3(0.98, 0.62, 0.36);
    vec3 blush = vec3(0.78, 0.36, 0.45);
    vec3 dusk = vec3(0.16, 0.13, 0.30);
    vec3 night = vec3(0.04, 0.05, 0.12);

    vec3 col = mix(horizon, blush, smoothstep(0.0, 0.12, h));
    col = mix(col, dusk, smoothstep(0.1, 0.38, h));
    col = mix(col, night, smoothstep(0.35, 0.9, h));
    col = mix(col, horizon * 0.55, smoothstep(0.0, -0.2, h));

    float sun = max(dot(dir, normalize(uSunDir)), 0.0);
    col += vec3(1.0, 0.72, 0.42) * pow(sun, 16.0) * 0.22;
    col += vec3(1.0, 0.85, 0.6) * pow(sun, 160.0) * 0.35;
    col += vec3(1.0, 0.95, 0.85) * smoothstep(0.9994, 0.9997, sun) * 1.2;
    return col;
  }
`;
