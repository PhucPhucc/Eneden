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
    // 1 when looking along the sun's azimuth, 0 when facing away from it.
    float azimuth = 0.5 + 0.5 * dot(normalize(dir.xz + vec2(1e-5)), normalize(sunDir.xz));
    float sunward = azimuth * azimuth;

    // Golden horizon → coral → pink → mauve → deep violet zenith. Facing
    // away from the sun the warm bands cool towards rose and mauve.
    vec3 gold = mix(vec3(0.86, 0.44, 0.4), vec3(1.12, 0.68, 0.3), sunward);
    vec3 coral = mix(vec3(0.74, 0.34, 0.4), vec3(1.0, 0.45, 0.3), sunward);
    vec3 pink = vec3(0.76, 0.32, 0.44);
    vec3 mauve = vec3(0.42, 0.21, 0.4);
    vec3 violet = vec3(0.19, 0.1, 0.29);
    vec3 zenith = vec3(0.07, 0.045, 0.16);

    vec3 col = mix(gold, coral, smoothstep(0.0, 0.06, h));
    col = mix(col, pink, smoothstep(0.04, 0.12, h));
    col = mix(col, mauve, smoothstep(0.1, 0.22, h));
    col = mix(col, violet, smoothstep(0.19, 0.38, h));
    col = mix(col, zenith, smoothstep(0.36, 0.85, h));
    col = mix(col, gold * 0.6, smoothstep(0.0, -0.2, h));

    // Layered warm glow around the low sun: wide and faint, then tighter.
    col += vec3(1.0, 0.6, 0.3) * pow(sun, 6.0) * 0.08;
    col += vec3(1.0, 0.55, 0.24) * pow(sun, 24.0) * 0.22;
    col += vec3(1.0, 0.76, 0.42) * pow(sun, 140.0) * 0.4;

    // Altocumulus deck: many small cloudlets, lit gold near the sun and coral
    // to mauve away from it, with bright thin edges (silver lining).
    float cover = 0.0;
    if (h > -0.02) {
      vec2 uv = dir.xz / (h + 0.1);
      vec2 cuv = uv * vec2(0.85, 1.7);
      float base = fbm(cuv * 0.45 + vec2(3.0, 1.0));
      float puffs = fbm(cuv * 2.3 - vec2(7.0, 2.0));
      float density = base * 0.62 + puffs * 0.55;
      cover = smoothstep(0.46, 0.62, density);
      cover *= smoothstep(0.004, 0.05, h) * (1.0 - smoothstep(0.75, 1.0, h));
      // Keep the sun disc itself clear.
      cover *= 1.0 - smoothstep(0.99, 0.999, sun) * 0.9;

      float lit = pow(sun, 7.0);
      float thin = smoothstep(0.78, 0.5, density);
      vec3 shade = mix(vec3(0.13, 0.06, 0.18), vec3(0.36, 0.13, 0.24), smoothstep(0.5, 0.04, h));
      vec3 litCol = mix(vec3(0.9, 0.36, 0.38), vec3(1.05, 0.56, 0.26), lit);
      float light = clamp(0.1 + lit * 0.95 + thin * 0.45 - h * 0.9, 0.0, 1.0);
      vec3 cloud = mix(shade, litCol, light);
      cloud += vec3(1.0, 0.7, 0.36) * pow(sun, 20.0) * thin * 0.7;
      col = mix(col, cloud, cover);
    }

    // Faint crepuscular rays fanning out from the sun through the haze.
    vec3 right = normalize(cross(sunDir, vec3(0.0, 1.0, 0.0)));
    vec3 up = cross(right, sunDir);
    // Offset keeps atan defined at the exact sun centre.
    float angle = atan(dot(dir, up), dot(dir, right) + 1e-4);
    float rays = noise2(vec2(angle * 9.0, 3.0)) * 0.6 + noise2(vec2(angle * 23.0, 7.0)) * 0.4;
    rays = smoothstep(0.45, 0.85, rays);
    float rayFade = smoothstep(0.86, 0.99, sun) * (1.0 - smoothstep(0.9985, 0.9998, sun));
    col += vec3(1.0, 0.66, 0.34) * rays * rayFade * smoothstep(-0.01, 0.03, h) * (1.0 - cover * 0.6) * 0.16;

    // Soft halo only: the disc itself is the SunDisc mesh, so the karst can
    // occlude it and the god rays can stream from it.
    col += vec3(1.0, 0.8, 0.5) * pow(sun, 900.0) * 0.5;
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
