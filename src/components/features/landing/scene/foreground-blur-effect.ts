import { BlendFunction, Effect, EffectAttribute } from "postprocessing";
import { Uniform } from "three";

/**
 * Lens-like depth of field for the hero framing: only the bottom of the
 * frame and its lower corners, where grass sits right in front of the lens,
 * go soft. A depth-based blur would also smear the sky and the far karst,
 * which the reference keeps crisp.
 */
const fragmentShader = /* glsl */ `
  uniform float uStrength;
  uniform float uRadius;

  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    float bottom = smoothstep(0.24, 0.0, uv.y);
    float corners = smoothstep(0.26, 0.48, abs(uv.x - 0.5)) * smoothstep(0.5, 0.12, uv.y);
    float amount = max(bottom, corners) * uStrength;
    if (amount < 0.01) {
      outputColor = inputColor;
      return;
    }

    // Golden-angle disc of taps approximates a round bokeh.
    vec3 sum = inputColor.rgb;
    float weight = 1.0;
    float radius = amount * uRadius;
    for (int i = 1; i < 20; i++) {
      float r = sqrt(float(i) / 20.0) * radius;
      float a = float(i) * 2.39996;
      vec2 offset = vec2(cos(a), sin(a)) * r * texelSize;
      sum += texture2D(inputBuffer, uv + offset).rgb;
      weight += 1.0;
    }
    outputColor = vec4(sum / weight, inputColor.a);
  }
`;

export class ForegroundBlurEffect extends Effect {
  constructor() {
    super("ForegroundBlurEffect", fragmentShader, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.CONVOLUTION,
      uniforms: new Map<string, Uniform<number>>([
        ["uStrength", new Uniform(1)],
        ["uRadius", new Uniform(10)],
      ]),
    });
  }

  setStrength(value: number) {
    this.uniforms.get("uStrength")!.value = value;
  }
}
