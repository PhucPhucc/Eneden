import {
  type ArcadeEntity,
  type ArcadePlayer,
  fitEcosystemWorld,
} from "@/lib/ecosystem-arcade";
import type { EcosystemArcadeConfig, EcosystemSpecies } from "@/types/game";

export interface ArcadeImages {
  arena: HTMLImageElement;
  atlas: HTMLImageElement;
}

function spriteSize(species: EcosystemSpecies) {
  if (species.role === "observe") return 76;
  if (species.role === "hazard") return 94;
  if (species.role === "rival") return 82;
  return species.minimumStage === 2 ? 68 : 54;
}

function drawSprite(
  context: CanvasRenderingContext2D,
  config: EcosystemArcadeConfig,
  atlas: HTMLImageElement,
  spriteIndex: number,
  x: number,
  y: number,
  size: number,
  angle: number,
) {
  const cellWidth = atlas.width / config.atlasColumns;
  const cellHeight = atlas.height / config.atlasRows;
  const column = spriteIndex % config.atlasColumns;
  const row = Math.floor(spriteIndex / config.atlasColumns);
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.drawImage(
    atlas,
    column * cellWidth,
    row * cellHeight,
    cellWidth,
    cellHeight,
    -size / 2,
    -size / 2,
    size,
    size,
  );
  context.restore();
}

/** Sizes the canvas to its box (DPR capped at 2). */
export function fitCanvas(canvas: HTMLCanvasElement) {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const targetWidth = Math.max(1, Math.round(bounds.width * pixelRatio));
  const targetHeight = Math.max(1, Math.round(bounds.height * pixelRatio));
  if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
    canvas.width = targetWidth;
    canvas.height = targetHeight;
  }
}

/** Arena, animals (observe targets get a soft halo) and the player sprite. */
export function drawArcadeScene(
  context: CanvasRenderingContext2D,
  {
    config,
    images,
    entities,
    player,
    stage,
    actionActive,
  }: {
    config: EcosystemArcadeConfig;
    images: ArcadeImages;
    entities: readonly ArcadeEntity[];
    player: ArcadePlayer;
    stage: 1 | 2 | 3;
    actionActive: boolean;
  },
) {
  const { width, height } = context.canvas;
  const { scale, offsetX, offsetY } = fitEcosystemWorld(
    width,
    height,
    config.worldWidth,
    config.worldHeight,
  );
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, width, height);
  context.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  context.drawImage(images.arena, 0, 0, config.worldWidth, config.worldHeight);

  for (const entity of entities) {
    const species = config.species[entity.speciesIndex];
    const size = spriteSize(species);
    const angle = Math.atan2(entity.vy, entity.vx) + Math.PI / 2;
    if (species.role === "observe") {
      context.save();
      context.globalAlpha = 0.24;
      context.fillStyle = "#fef3c7";
      context.beginPath();
      context.arc(entity.x, entity.y, size * 0.58, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
    drawSprite(
      context,
      config,
      images.atlas,
      species.spriteIndex,
      entity.x,
      entity.y,
      size,
      angle,
    );
  }

  const playerSize = 80 + stage * 18;
  if (actionActive) {
    context.save();
    context.strokeStyle = "rgba(255, 248, 220, 0.85)";
    context.lineWidth = 8;
    context.beginPath();
    context.arc(player.x, player.y, playerSize * 0.72, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }
  drawSprite(
    context,
    config,
    images.atlas,
    config.playerSpriteIndices[stage - 1],
    player.x,
    player.y,
    playerSize,
    player.angle,
  );
}
