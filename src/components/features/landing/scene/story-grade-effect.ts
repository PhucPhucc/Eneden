import { BlendFunction, Effect } from "postprocessing";
import { Uniform, type WebGLRenderer, type WebGLRenderTarget } from "three";

/**
 * Story colour grade: drains colour to a cool grey, brings it back as a
 * circle growing from the centre of the screen, and adds film grain.
 */
const fragmentShader = /* glsl */ `
  uniform float uSaturation;
  uniform float uReveal;
  uniform float uGrain;
  uniform float uTime;
  uniform float uAspect;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    vec3 color = inputColor.rgb;
    float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
    // Bleak, slightly darkened cool grey.
    vec3 grey = vec3(pow(luma, 1.25) * 0.72) * vec3(0.93, 0.97, 1.04);

    float dist = length((uv - 0.5) * vec2(uAspect, 1.0));
    float reveal = 1.0 - smoothstep(uReveal - 0.3, uReveal, dist);
    color = mix(grey, color, max(uSaturation, reveal));

    float noise = hash(uv * vec2(1931.0, 1087.0) + fract(uTime * 7.0) * 113.0) - 0.5;
    color += noise * uGrain;

    outputColor = vec4(color, inputColor.a);
  }
`;

export class StoryGradeEffect extends Effect {
  constructor() {
    super("StoryGradeEffect", fragmentShader, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, Uniform<number>>([
        ["uSaturation", new Uniform(1)],
        ["uReveal", new Uniform(0)],
        ["uGrain", new Uniform(0.03)],
        ["uTime", new Uniform(0)],
        ["uAspect", new Uniform(1)],
      ]),
    });
  }

  setGrade(values: {
    saturation: number;
    revealRadius: number;
    grain: number;
    aspect: number;
  }) {
    this.uniforms.get("uSaturation")!.value = values.saturation;
    this.uniforms.get("uReveal")!.value = values.revealRadius;
    this.uniforms.get("uGrain")!.value = values.grain;
    this.uniforms.get("uAspect")!.value = values.aspect;
  }

  override update(
    _renderer: WebGLRenderer,
    _inputBuffer: WebGLRenderTarget,
    deltaTime = 0,
  ) {
    this.uniforms.get("uTime")!.value += deltaTime;
  }
}
