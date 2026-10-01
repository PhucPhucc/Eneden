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

    // Golden horizon → peach → rose → violet zenith.
    vec3 horizon = vec3(1.0, 0.6, 0.26);
    vec3 peach = vec3(0.86, 0.38, 0.26);
    vec3 rose = vec3(0.55, 0.22, 0.36);
    vec3 violet = vec3(0.24, 0.14, 0.34);
    vec3 zenith = vec3(0.09, 0.07, 0.2);

    vec3 col = mix(horizon, peach, smoothstep(0.0, 0.08, h));
    col = mix(col, rose, smoothstep(0.06, 0.2, h));
    col = mix(col, violet, smoothstep(0.18, 0.42, h));
    col = mix(col, zenith, smoothstep(0.4, 0.9, h));
    col = mix(col, horizon * 0.6, smoothstep(0.0, -0.2, h));

    // Broad warm glow around the low sun.
    col += vec3(1.0, 0.55, 0.22) * pow(sun, 8.0) * 0.28;
    col += vec3(1.0, 0.75, 0.4) * pow(sun, 90.0) * 0.4;

    // Streaky sunset clouds projected onto a flat layer.
    if (h > 0.0) {
      vec2 uv = dir.xz / (h + 0.08);
      uv *= vec2(0.55, 1.6);
      float shape = fbm(uv * 0.9 + vec2(3.0, 1.0));
      float detail = fbm(uv * 3.2 - vec2(7.0, 2.0));
      float density = shape * 0.75 + detail * 0.35;
      float cover = smoothstep(0.42, 0.7, density);
      cover *= smoothstep(0.015, 0.07, h) * (1.0 - smoothstep(0.55, 0.95, h));

      float lit = pow(sun, 3.0);
      vec3 shadow = mix(vec3(0.26, 0.12, 0.26), vec3(0.5, 0.2, 0.24), smoothstep(0.35, 0.0, h));
      vec3 rim = mix(vec3(0.98, 0.42, 0.26), vec3(1.0, 0.68, 0.3), lit);
      float edge = smoothstep(0.5, 0.62, density) - smoothstep(0.66, 0.85, density) * 0.5;
      vec3 cloud = mix(shadow, rim, clamp(0.35 + lit * 0.9 + edge * 0.5 - h * 0.6, 0.0, 1.0));
      col = mix(col, cloud, cover * 0.95);
    }

    // Sun disc with a soft halo.
    col += vec3(1.0, 0.86, 0.6) * pow(sun, 900.0) * 1.2;
    col += vec3(1.0, 0.96, 0.85) * smoothstep(0.99935, 0.99965, sun) * 1.6;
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
