import { jumpHeight, type RunnerState } from "@/lib/river-runner";
import type { RiverRunnerConfig } from "@/types/game";

const W = 720;
const H = 820;
export function drawRunner(
  ctx: CanvasRenderingContext2D,
  state: RunnerState,
  config: RiverRunnerConfig,
  reducedMotion: boolean,
) {
  const canvas = ctx.canvas;
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  const ellipse = (
    x: number,
    y: number,
    rx: number,
    ry: number,
    color: string,
    rotation = 0,
  ) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
    ctx.fill();
  };
  const polygon = (points: number[][], color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fill();
  };
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#c7e8d0");
  sky.addColorStop(0.3, "#ebedc6");
  sky.addColorStop(1, "#254f41");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  ellipse(490, 100, 43, 43, "#fff2bd");
  for (let i = 0; i < 12; i++) {
    ellipse(
      i * 74 - 30,
      205 + Math.sin(i) * 18,
      100,
      85,
      i % 2 ? "#638a61" : "#70986b",
    );
    ellipse(i * 76, 244, 70, 72, "#416f52");
  }
  polygon(
    [
      [300, 238],
      [420, 238],
      [820, 820],
      [-100, 820],
    ],
    "#a5b47a",
  );
  const river = ctx.createLinearGradient(0, 240, 0, H);
  river.addColorStop(0, "#438d83");
  river.addColorStop(0.45, "#216e6f");
  river.addColorStop(1, "#123f52");
  ctx.fillStyle = river;
  ctx.beginPath();
  ctx.moveTo(310, 238);
  ctx.lineTo(410, 238);
  ctx.lineTo(760, H);
  ctx.lineTo(-40, H);
  ctx.closePath();
  ctx.fill();
  // Screen projection is independent of world-space hitboxes.
  const project = (lane: number, z: number) => {
    const p = Math.max(0, Math.min(1.15, 1 - z / 120));
    const depth = p * p;
    return {
      x: W / 2 + lane * (22 + depth * 167),
      y: 242 + depth * 450,
      scale: 0.13 + depth * 0.87,
    };
  };
  ctx.strokeStyle = "#96d5b526";
  ctx.lineWidth = 2;
  for (const lane of [-0.5, 0.5]) {
    ctx.beginPath();
    ctx.moveTo(360 + lane * 22, 242);
    ctx.lineTo(360 + lane * 229, 820);
    ctx.stroke();
  }
  const offset = reducedMotion ? 0 : state.distance;
  for (let i = 0; i < 23; i++) {
    const z = 120 - ((i * 6 + offset) % 120);
    const p = project(Math.sin(i * 5) * 1.55, z);
    ctx.strokeStyle = "#ade1ca35";
    ctx.lineWidth = 1 + p.scale;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 9 + 20 * p.scale, 2 * p.scale, 0, 0, Math.PI);
    ctx.stroke();
  }
  // Repeating riverbank plants frame the water without covering the lanes.
  for (let i = 0; i < 10; i++) {
    const z = 115 - ((i * 12 + offset * 0.7) % 120);
    const p = project(0, z);
    for (const sign of [-1, 1]) {
      const x = 360 + sign * (58 + 345 * p.scale);
      ctx.strokeStyle = "#719956";
      ctx.lineWidth = 5 * p.scale;
      for (let j = -1; j <= 1; j++) {
        ctx.beginPath();
        ctx.moveTo(x, p.y + 30);
        ctx.quadraticCurveTo(
          x + j * 24 * p.scale,
          p.y,
          x + j * 38 * p.scale,
          p.y - 65 * p.scale,
        );
        ctx.stroke();
      }
      ellipse(x + sign * 20, p.y + 28, 35 * p.scale, 12 * p.scale, "#335d42");
    }
  }
  const fish = (x: number, y: number, scale: number, high: boolean) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ellipse(0, 0, 28, 28, high ? "#fff1aa25" : "#ffc95e18");
    polygon(
      [
        [-13, 0],
        [-29, -12],
        [-27, 13],
      ],
      "#ed9b3c",
    );
    ellipse(2, 0, 20, 12, "#ffd16b", -0.15);
    ellipse(6, -3, 13, 5, "#ffe6a0", -0.15);
    ellipse(14, -3, 2.5, 3, "#3c5147");
    ctx.restore();
  };
  for (const object of state.objects) {
    const p = project(object.lane, object.z);
    if (object.kind === "fish") {
      fish(p.x, p.y - (object.high ? 112 : 20) * p.scale, p.scale, object.high);
      continue;
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.scale, p.scale);
    ellipse(0, 5, 52, 12, "#082f3f70");
    if (object.kind === "log") {
      ctx.fillStyle = "#81583d";
      ctx.beginPath();
      ctx.roundRect(-50, -28, 100, 34, 12);
      ctx.fill();
      ellipse(44, -11, 12, 17, "#c79561");
      ellipse(44, -11, 6, 10, "#976b46");
      ctx.strokeStyle = "#b58550";
      ctx.lineWidth = 3;
      for (const y of [-20, -7]) {
        ctx.beginPath();
        ctx.moveTo(-38, y);
        ctx.lineTo(28, y + 2);
        ctx.stroke();
      }
      polygon(
        [
          [-23, -22],
          [-30, -46],
          [-18, -43],
          [-9, -20],
        ],
        "#81583d",
      );
    } else if (object.kind === "litter") {
      ctx.rotate(-0.3);
      ctx.fillStyle = "#becbc1";
      ctx.beginPath();
      ctx.roundRect(-28, -22, 56, 29, 8);
      ctx.fill();
      ctx.fillStyle = "#7da8a3";
      ctx.fillRect(-8, -21, 18, 28);
      ctx.fillStyle = "#ebc96e";
      ctx.fillRect(26, -16, 11, 17);
    } else {
      polygon(
        [
          [-55, 5],
          [-47, -48],
          [-15, -80],
          [24, -65],
          [52, -30],
          [56, 8],
        ],
        "#5a7972",
      );
      polygon(
        [
          [-43, -42],
          [-15, -70],
          [8, -39],
          [-11, -10],
        ],
        "#a8b8a1",
      );
      ctx.fillStyle = "#d2a769";
      ctx.save();
      ctx.rotate(-0.35);
      ctx.fillRect(-52, -29, 101, 16);
      ctx.restore();
      ellipse(23, -40, 22, 21, "#2c514f");
      ellipse(23, -40, 12, 11, "#69877b");
    }
    ctx.restore();
  }
  const player = project(state.x, 0);
  const height = jumpHeight(state, config);
  ellipse(
    player.x,
    player.y + 18,
    43 - height * 9,
    15 - height * 4,
    "#061e3375",
  );
  if (!height) {
    ctx.strokeStyle = "#b4e9d57a";
    ctx.lineWidth = 3;
    for (const sign of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(
        player.x + sign * 28,
        player.y + 22,
        27,
        10,
        sign * 0.4,
        0,
        Math.PI,
      );
      ctx.stroke();
    }
  }
  ctx.save();
  ctx.translate(player.x, player.y - height * 115);
  const wiggle =
    reducedMotion || state.status !== "playing"
      ? 0
      : Math.sin(state.elapsed * 12) * 0.09;
  ctx.rotate(wiggle);
  // Otter seen from behind: long tapered tail, webbed feet and rounded ears.
  ctx.fillStyle = "#705041";
  ctx.beginPath();
  ctx.moveTo(-14, 23);
  ctx.quadraticCurveTo(-14, 69, 8, 86);
  ctx.quadraticCurveTo(11, 54, 18, 26);
  ctx.fill();
  ellipse(-32, 17, 13, 24, "#644737", -0.65);
  ellipse(32, 17, 13, 24, "#644737", 0.65);
  ellipse(0, 0, 33, 51, "#896147");
  ellipse(0, -4, 22, 40, "#a07953");
  ellipse(-23, -46, 11, 12, "#654536");
  ellipse(23, -46, 11, 12, "#654536");
  ellipse(0, -40, 32, 30, "#95704f");
  ellipse(0, -62, 19, 8, "#c8b28a");
  ellipse(0, -67, 7, 5, "#3b302a");
  ctx.restore();
  // Soft frame shading keeps the focus on the river.
  const shade = ctx.createLinearGradient(0, H - 80, 0, H);
  shade.addColorStop(0, "#072e3800");
  shade.addColorStop(1, "#072e3880");
  ctx.fillStyle = shade;
  ctx.fillRect(0, H - 80, W, 80);
}
