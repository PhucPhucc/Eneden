export interface MetricState {
  waterLevelCm: number;
  biodiversityScore: number; // 0 - 100
  tuberDensity: number; // 0 - 100
  craneCount: number;
  communityScore: number; // 0 - 100
  fireRisk: number; // 0 - 100
}

export interface MetricDelta {
  waterLevelCm: number;
  biodiversityDelta: number;
  tuberDensityDelta: number;
  craneDelta: number;
  communityDelta: number;
  fireRiskDelta: number;
}

export interface SimulatorChoice {
  id: string;
  labelVi: string;
  labelEn: string;
  descriptionVi: string;
  descriptionEn: string;
  impactVi: string;
  impactEn: string;
  targetWaterLevelCm: number;
  deltas: MetricDelta;
  nextNodeId?: string;
  endingId?: string;
}

export interface SimulatorNode {
  id: string;
  monthLabelVi: string;
  monthLabelEn: string;
  titleVi: string;
  titleEn: string;
  storyVi: string;
  storyEn: string;
  mood: "balanced" | "stressed" | "recovering" | "danger";
  choices: SimulatorChoice[];
}

export interface SimulatorEnding {
  id: string;
  titleVi: string;
  titleEn: string;
  badgeVi: string;
  badgeEn: string;
  summaryVi: string;
  summaryEn: string;
  quoteVi: string;
  quoteEn: string;
  mood: "balanced" | "stressed" | "recovering" | "danger";
  bgGradient: string;
}
