/** Sunset palette shared by the sky dome and the water reflection. */
export const SUN_DIRECTION: [number, number, number] = [0.42, 0.075, -1];

/** Value noise + fbm, shared by the sky clouds, water glitter and mist. */
export const NOISE_GLSL = /* glsl */ `
  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
      mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 5; i++) {
      value += amp * noise2(p);
      p = p * 2.03 + vec2(17.0, 9.0);
      amp *= 0.5;
    }
    return value;
  }
`;

/**
 * Procedural sunset sky. It is static, so it is only evaluated once to bake
 * the panorama that the sky dome and the water sample (see SKY_SAMPLE_GLSL).
 */
export const SKY_GLSL = /* glsl */ `
  uniform vec3 uSunDir;
  ${NOISE_GLSL}

  vec3 skyColor(vec3 dir) {
    float h = dir.y;
    vec3 sunDir = normalize(uSunDir);
    float sun = max(dot(dir, sunDir), 0.0);

    // Golden horizon → peach → rose → violet → deep indigo zenith.
    vec3 horizon = vec3(1.0, 0.58, 0.24);
    vec3 peach = vec3(0.9, 0.4, 0.27);
    vec3 rose = vec3(0.6, 0.24, 0.36);
    vec3 violet = vec3(0.27, 0.14, 0.34);
    vec3 zenith = vec3(0.08, 0.06, 0.19);

    vec3 col = mix(horizon, peach, smoothstep(0.0, 0.07, h));
    col = mix(col, rose, smoothstep(0.05, 0.18, h));
    col = mix(col, violet, smoothstep(0.16, 0.4, h));
    col = mix(col, zenith, smoothstep(0.38, 0.85, h));
    col = mix(col, horizon * 0.6, smoothstep(0.0, -0.2, h));

    // Broad warm glow around the low sun.
    col += vec3(1.0, 0.5, 0.2) * pow(sun, 14.0) * 0.3;
    col += vec3(1.0, 0.72, 0.36) * pow(sun, 120.0) * 0.6;

    // Altocumulus deck: many small cloudlets, lit gold near the sun and rose
    // to violet away from it, with bright thin edges (silver lining).
    if (h > -0.02) {
      vec2 uv = dir.xz / (h + 0.1);
      vec2 cuv = uv * vec2(0.85, 1.7);
      float base = fbm(cuv * 0.45 + vec2(3.0, 1.0));
      float puffs = fbm(cuv * 2.3 - vec2(7.0, 2.0));
      float density = base * 0.62 + puffs * 0.55;
      float cover = smoothstep(0.46, 0.62, density);
      cover *= smoothstep(0.004, 0.05, h) * (1.0 - smoothstep(0.75, 1.0, h));
      // Keep the sun disc itself clear.
      cover *= 1.0 - smoothstep(0.996, 0.9995, sun) * 0.85;

      float lit = pow(sun, 7.0);
      float thin = smoothstep(0.78, 0.5, density);
      vec3 shade = mix(vec3(0.14, 0.06, 0.17), vec3(0.38, 0.12, 0.2), smoothstep(0.5, 0.04, h));
      vec3 litCol = mix(vec3(0.95, 0.34, 0.34), vec3(1.25, 0.62, 0.24), lit);
      float light = clamp(0.1 + lit * 1.1 + thin * 0.55 - h * 0.9, 0.0, 1.15);
      vec3 cloud = mix(shade, litCol, light);
      cloud += vec3(1.0, 0.72, 0.38) * pow(sun, 14.0) * thin * 1.3;
      col = mix(col, cloud, cover);
    }

    // Sun disc with a soft halo, bright enough to bloom.
    col += vec3(1.0, 0.82, 0.55) * pow(sun, 600.0) * 1.6;
    col += vec3(1.0, 0.95, 0.82) * smoothstep(0.9992, 0.99955, sun) * 4.0;
    return col;
  }
`;

/** Vertical range of the baked sky panorama, as the direction's y. */
export const SKY_BAKE_MIN_Y = -0.3;

/**
 * Looks up the baked sky panorama: u is the azimuth, v is linear in dir.y
 * over [SKY_BAKE_MIN_Y, 1] so the horizon keeps most of the resolution.
 */
export const SKY_SAMPLE_GLSL = /* glsl */ `
  uniform sampler2D uSky;

  vec3 skyColor(vec3 dir) {
    float u = atan(dir.x, -dir.z) * 0.15915494 + 0.5;
    float v = (dir.y - (${SKY_BAKE_MIN_Y.toFixed(2)})) / (1.0 - (${SKY_BAKE_MIN_Y.toFixed(2)}));
    return texture2D(uSky, vec2(u, clamp(v, 0.0, 1.0))).rgb;
  }
`;

/** Inverse of SKY_SAMPLE_GLSL: panorama uv → view direction, for the bake. */
export const SKY_BAKE_GLSL = /* glsl */ `
  ${SKY_GLSL}
  varying vec2 vUv;
  void main() {
    float theta = (vUv.x - 0.5) * 6.28318530718;
    float y = mix(${SKY_BAKE_MIN_Y.toFixed(2)}, 1.0, vUv.y);
    float r = sqrt(max(1.0 - y * y, 0.0));
    vec3 dir = vec3(sin(theta) * r, y, -cos(theta) * r);
    gl_FragColor = vec4(skyColor(dir), 1.0);
  }
`;
