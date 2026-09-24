import type { AnimalGame, RiverRunnerConfig } from "../../src/types/game";

/** Publication content only; never imported by the application. */
export function buildOtterGame(): AnimalGame {
  const config: RiverRunnerConfig = {
    initialSpeed: 12,
    maximumSpeed: 24,
    accelerationSeconds: 90,
    spawnIntervalSeconds: 1.8,
    laneChangeSeconds: 0.18,
    jumpSeconds: 0.85,
  };
  return {
    id: "otter-river-runner",
    type: "river-runner",
    version: 1,
    enabled: false,
    titleVi: "Rái cá vượt dòng",
    titleEn: "Otter River Run",
    descriptionVi:
      "Bơi qua ba làn sông, nhảy nhặt cá và né gỗ, rác để lập kỷ lục mới.",
    descriptionEn:
      "Swim across three river lanes, leap for fish and dodge logs and litter to beat your best.",
    config: { ...config },
  };
}
