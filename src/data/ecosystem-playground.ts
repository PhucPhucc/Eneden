export type EcosystemMood = "balanced" | "stressed" | "recovering";

export interface EcosystemChoice {
  id: string;
  labelVi: string;
  labelEn: string;
  descriptionVi: string;
  descriptionEn: string;
  mood: EcosystemMood;
  impactVi: string;
  impactEn: string;
  targetWaterLevelCm: number;
}

export interface EcosystemHotspot {
  id: string;
  titleVi: string;
  titleEn: string;
  descVi: string;
  descEn: string;
  icon: "water" | "grass" | "bird" | "fire";
}

export interface EcosystemScenario {
  id: string;
  titleVi: string;
  titleEn: string;
  bodyVi: string;
  bodyEn: string;
  choices: EcosystemChoice[];
}

export const ECOSYSTEM_HOTSPOTS: EcosystemHotspot[] = [
  {
    id: "water",
    titleVi: "Nhịp Nước Rút Theo Mùa",
    titleEn: "Seasonal Water Drawdown",
    descVi:
      "Vào mùa khô (tháng 12 - tháng 5), nước rút nông (10-25cm) phơi màu đất bãi, kích thích củ năn kim nẩy mầm. Nếu giữ nước quá sâu (>35cm) quanh năm, củ năn sẽ bị thối hoắc không thể mọc.",
    descEn:
      "During dry season (Dec - May), shallow water (10-25cm) exposes mudflats, triggering Eleocharis tubers to sprout. Constant deep water (>35cm) causes tubers to rot.",
    icon: "water",
  },
  {
    id: "grass",
    titleVi: "Thảm Cỏ Năn Kim (Eleocharis)",
    titleEn: "Eleocharis Grassland",
    descVi:
      "Cỏ năn kim kết củ dưới lòng đất ngập nước nông. Đây là món ăn khoái khẩu duy nhất giúp Sếu Đầu Đỏ tích trữ năng lượng trước khi di cư.",
    descEn:
      "Eleocharis forms tubers under shallow water mud. This is the primary energy food source for Sarus Cranes before migration.",
    icon: "grass",
  },
  {
    id: "crane",
    titleVi: "Sếu Đầu Đỏ (Antigone antigone)",
    titleEn: "Sarus Crane (Antigone antigone)",
    descVi:
      "Loài chim cao nhất biết bay trên thế giới. Sếu chỉ đáp xuống Tràm Chim khi mặt nước đủ nông và bãi năn kim giàu củ tươi.",
    descEn:
      "The tallest flying bird species in the world. Sarus Cranes land at Tram Chim only when water is shallow and tubers are abundant.",
    icon: "bird",
  },
  {
    id: "fire",
    titleVi: "Quản Lý Cháy Chủ Động",
    titleEn: "Active Fire Management",
    descVi:
      "Vào cuối mùa khô, việc dọn bớt thảm thực vật khô giúp đất hồi sinh và ngăn thảm họa cháy ngầm dưới lớp than bùn.",
    descEn:
      "At the end of dry season, controlled clearing of dry biomass revitalizes peat soil and prevents catastrophic underground peat fires.",
    icon: "fire",
  },
];

export const TRAM_CHIM_PLAYGROUND_SCENARIO: EcosystemScenario = {
  id: "tram-chim-water-season",
  titleVi: "Một mùa nước cho Tràm Chim",
  titleEn: "One season for Tram Chim",
  bodyVi:
    "Tràm Chim là một nhịp thở của nước. Hãy chọn cách bạn muốn chăm sóc vùng đất ngập nước này, hoặc tự do điều chỉnh thanh trượt mực nước để quan sát phản ứng của đồng cỏ và đàn Sếu.",
  bodyEn:
    "Tram Chim breathes with water. Choose a preset or freely adjust the water level slider to observe how the grassland and Sarus Cranes respond.",
  choices: [
    {
      id: "seasonal-water",
      labelVi: "Giữ nhịp nước theo mùa (20cm)",
      labelEn: "Keep seasonal rhythm (20cm)",
      descriptionVi:
        "Mực nước nông theo mùa giúp năn kim phát triển củ — nguồn thức ăn quan trọng của Sếu đầu đỏ.",
      descriptionEn:
        "Seasonal shallow water helps Eleocharis grow its tubers — an important food source for Sarus Cranes.",
      mood: "balanced",
      impactVi: "Đồng cỏ mở ra. Năn kim có thời gian hồi phục rực rỡ.",
      impactEn: "The grassland opens up. Eleocharis Tubers thrive.",
      targetWaterLevelCm: 20,
    },
    {
      id: "deep-water",
      labelVi: "Giữ nước thật sâu (45cm)",
      labelEn: "Hold water deep (45cm)",
      descriptionVi:
        "Nước sâu ngăn cháy rừng tức thời, nhưng làm ngập úng củ năn kim và biến bãi kiếm ăn thành lòng hồ.",
      descriptionEn:
        "Deep water stops surface fires instantly, but rots tubers and turns feeding grounds into deep lakes.",
      mood: "stressed",
      impactVi: "Mặt nước dâng cao. Củ năn thối rửa, Sếu phải bay đi nơi khác.",
      impactEn: "Water rises. Tubers rot and cranes leave for other wetlands.",
      targetWaterLevelCm: 45,
    },
    {
      id: "restore-grassland",
      labelVi: "Nước nông rút kiệt (12cm)",
      labelEn: "Shallow drawdown (12cm)",
      descriptionVi:
        "Nước rút tạo bãi bồi phơi màu, ngọn năn nhú mầm xanh tươi thu hút Sếu kéo về đông đúc.",
      descriptionEn:
        "Water recedes to expose rich mudflats; fresh green shoots sprout, attracting large crane flocks.",
      mood: "recovering",
      impactVi: "Những mảng xanh non bạt ngàn trở lại. Đàn Sếu tụ hội kiếm ăn.",
      impactEn: "Lush green patches return. Crane flocks gather to feed.",
      targetWaterLevelCm: 12,
    },
  ],
};

export const TRAM_CHIM_PLAYGROUND_STAMP_ID = "ecosystem_tram_chim";
