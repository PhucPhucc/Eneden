/**
 * Bearing of the sun (and moon) that the scene is composed around; its
 * height comes from the atmosphere (see atmosphere-runtime.ts).
 */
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
 * Procedural sky, coloured by the atmosphere uniforms (see
 * atmosphere-runtime.ts). It is only evaluated to bake the panorama that the
 * sky dome and the water sample (see SKY_SAMPLE_GLSL), and re-baked while the
 * time of day or weather is changing.
 */
export const SKY_GLSL = /* glsl */ `
  uniform vec3 uSunDir;
  uniform vec3 uHorizonSun;
  uniform vec3 uHorizonAway;
  uniform vec3 uLowSun;
  uniform vec3 uLowAway;
  uniform vec3 uSkyMid;
  uniform vec3 uSkyHigh;
  uniform vec3 uSkyUpper;
  uniform vec3 uZenith;
  uniform vec3 uGlow;
  uniform float uGlowStrength;
  uniform float uCloudCover;
  uniform vec3 uCloudShade;
  uniform vec3 uCloudLit;
  uniform float uStars;
  ${NOISE_GLSL}

  vec3 skyColor(vec3 dir) {
    float h = dir.y;
    vec3 sunDir = normalize(uSunDir);
    float sun = max(dot(dir, sunDir), 0.0);
    // 1 when looking along the sun's azimuth, 0 when facing away from it.
    float azimuth = 0.5 + 0.5 * dot(normalize(dir.xz + vec2(1e-5)), normalize(sunDir.xz));
    float sunward = azimuth * azimuth;

    // Horizon → low → mid → high → upper → zenith bands. Facing away from
    // the sun the two lowest bands take their cooler "away" colours.
    vec3 horizon = mix(uHorizonAway, uHorizonSun, sunward);
    vec3 low = mix(uLowAway, uLowSun, sunward);

    vec3 col = mix(horizon, low, smoothstep(0.0, 0.06, h));
    col = mix(col, uSkyMid, smoothstep(0.04, 0.12, h));
    col = mix(col, uSkyHigh, smoothstep(0.1, 0.22, h));
    col = mix(col, uSkyUpper, smoothstep(0.19, 0.38, h));
    col = mix(col, uZenith, smoothstep(0.36, 0.85, h));
    col = mix(col, horizon * 0.6, smoothstep(0.0, -0.2, h));

    // Stars, hidden behind the clouds below.
    float starField = 0.0;
    if (h > 0.0 && uStars > 0.0) {
      vec3 cell = floor(dir * 420.0);
      float seed = hash12(cell.xz + cell.y * 37.0);
      starField = smoothstep(0.9965, 1.0, seed) * (0.4 + 2.6 * hash12(cell.zy + 11.0));
      starField *= uStars * smoothstep(0.02, 0.25, h);
    }

    // Layered glow around the sun (or moon): wide and faint, then tighter.
    vec3 haloTint = mix(uGlow, vec3(1.0), 0.35);
    col += uGlow * pow(sun, 6.0) * 0.08 * uGlowStrength;
    col += uGlow * pow(sun, 24.0) * 0.22 * uGlowStrength;
    col += haloTint * pow(sun, 140.0) * 0.4 * uGlowStrength;

    // Altocumulus deck: many small cloudlets, lit by the sun near it and
    // shaded away from it, with bright thin edges (silver lining). Higher
    // cover lowers the density threshold until the deck closes overhead.
    float cover = 0.0;
    if (h > -0.02) {
      vec2 uv = dir.xz / (h + 0.1);
      vec2 cuv = uv * vec2(0.85, 1.7);
      float base = fbm(cuv * 0.45 + vec2(3.0, 1.0));
      float puffs = fbm(cuv * 2.3 - vec2(7.0, 2.0));
      float density = base * 0.62 + puffs * 0.55;
      cover = smoothstep(0.46 - uCloudCover * 0.34, 0.62 - uCloudCover * 0.2, density);
      cover = max(cover, uCloudCover * uCloudCover * 0.85);
      cover *= smoothstep(0.004, 0.05, h) * (1.0 - smoothstep(0.75, 1.0, h) * (1.0 - uCloudCover));
      // Keep the sun disc itself clear unless the sky is overcast.
      cover *= 1.0 - smoothstep(0.99, 0.999, sun) * 0.9 * (1.0 - uCloudCover);

      float lit = clamp(pow(sun, 7.0) * uGlowStrength, 0.0, 1.0);
      float thin = smoothstep(0.78, 0.5, density);
      vec3 shade = uCloudShade * mix(0.45, 1.0, smoothstep(0.5, 0.04, h));
      vec3 litCol = mix(uCloudLit, uGlow * 1.05, lit);
      float light = clamp(0.1 + lit * 0.95 + thin * 0.45 - h * 0.9, 0.0, 1.0);
      vec3 cloud = mix(shade, litCol, light);
      cloud += uGlow * pow(sun, 20.0) * thin * 0.7 * uGlowStrength;
      col = mix(col, cloud, cover);
    }
    col += vec3(starField) * (1.0 - cover);

    // Faint crepuscular rays fanning out from the sun through the haze.
    vec3 right = normalize(cross(sunDir, vec3(0.0, 1.0, 0.0)));
    vec3 up = cross(right, sunDir);
    // Offset keeps atan defined at the exact sun centre.
    float angle = atan(dot(dir, up), dot(dir, right) + 1e-4);
    float rays = noise2(vec2(angle * 9.0, 3.0)) * 0.6 + noise2(vec2(angle * 23.0, 7.0)) * 0.4;
    rays = smoothstep(0.45, 0.85, rays);
    float rayFade = smoothstep(0.86, 0.99, sun) * (1.0 - smoothstep(0.9985, 0.9998, sun));
    col += haloTint * rays * rayFade * smoothstep(-0.01, 0.03, h) * (1.0 - cover * 0.6) * 0.16 * uGlowStrength;

    // Soft halo only: the disc itself is the SunDisc mesh, so the karst can
    // occlude it and the god rays can stream from it.
    col += mix(uGlow, vec3(1.0), 0.5) * pow(sun, 900.0) * 0.5 * uGlowStrength;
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
