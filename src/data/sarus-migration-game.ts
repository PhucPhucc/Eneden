import type { AnimalGame, MigrationJourneyConfig } from "@/types/game";

const strategy =
  "https://savingcranes.org/wp-content/uploads/2024/10/crane_conservation_strategy_sarus_crane.pdf";
const fieldGuide = "https://savingcranes.org/species-field-guide/sarus-crane/";

/** First-party publication content. Animal identity still comes only from Firestore. */
export function buildSarusMigrationGame(): AnimalGame {
  const config: MigrationJourneyConfig = {
    flockSize: 8,
    minSurvivors: 4,
    stages: [
      {
        id: "preah-vihear",
        nameVi: "Rừng khộp Preah Vihear",
        nameEn: "Preah Vihear dry forest",
        scenery: "forest",
        seconds: 35,
        powerLines: 0.15,
        poisonFields: 0.05,
        dryWetlands: 0.1,
        sedgeFields: 0.5,
      },
      {
        id: "tonle-sap",
        nameVi: "Vùng ngập Biển Hồ",
        nameEn: "Tonle Sap floodplain",
        scenery: "floodplain",
        seconds: 40,
        powerLines: 0.3,
        poisonFields: 0.25,
        dryWetlands: 0.2,
        sedgeFields: 0.5,
        cardId: "crane-migration",
      },
      {
        id: "mekong",
        nameVi: "Sông Mekong – Tràm Chim",
        nameEn: "Mekong River – Tràm Chim",
        scenery: "river",
        seconds: 45,
        powerLines: 0.45,
        poisonFields: 0.3,
        dryWetlands: 0.35,
        sedgeFields: 0.4,
        cardId: "crane-tram-chim",
      },
      {
        id: "phu-my",
        nameVi: "Đồng cỏ Phú Mỹ",
        nameEn: "Phú Mỹ grassland",
        scenery: "grassland",
        seconds: 35,
        powerLines: 0.35,
        poisonFields: 0.2,
        dryWetlands: 0.15,
        sedgeFields: 0.6,
        cardId: "crane-status",
      },
    ],
    cards: [
      {
        id: "crane-breeding",
        trigger: "intro",
        titleVi: "Rời nơi làm tổ",
        titleEn: "Leaving the nesting grounds",
        textVi:
          "Sếu làm tổ trên đồng cỏ ngập giữa rừng khộp ở bắc Campuchia, rồi bay về đồng bằng vào mùa khô.",
        textEn:
          "Cranes nest in flooded grassland inside dry forest in northern Cambodia, then fly to the lowlands for the dry season.",
        sourceUrl: strategy,
      },
      {
        id: "crane-sedge",
        trigger: "sedge",
        titleVi: "Củ năng",
        titleEn: "Spike-rush tubers",
        textVi:
          "Sếu dùng mỏ đào củ cỏ năng. Ở Tràm Chim, đây là nguồn thức ăn chính của chúng.",
        textEn:
          "Cranes dig up spike-rush tubers with their bills; at Tràm Chim these are their main food.",
        sourceUrl:
          "https://vjs.ac.vn/index.php/vjbio/article/download/15908/384732/408393",
      },
      {
        id: "crane-power-lines",
        trigger: "power-line",
        titleVi: "Dây điện",
        titleEn: "Power lines",
        textVi: "Va chạm với dây điện là một nguyên nhân khiến sếu bị chết.",
        textEn: "Collisions with power lines kill sarus cranes.",
        sourceUrl: fieldGuide,
      },
      {
        id: "crane-poison",
        trigger: "poison",
        titleVi: "Ruộng phun thuốc",
        titleEn: "Sprayed fields",
        textVi:
          "Hoá chất phun trên ruộng và bả độc dùng để săn chim có thể đầu độc sếu.",
        textEn:
          "Crop chemicals and poison baits used to hunt birds can poison cranes.",
        sourceUrl: strategy,
      },
      {
        id: "crane-dry-wetland",
        trigger: "dry-wetland",
        titleVi: "Đất ngập nước bị tháo khô",
        titleEn: "Drained wetland",
        textVi:
          "Phần lớn Đồng Tháp Mười xưa đã bị tháo khô để làm ruộng, nên sếu mất dần nơi kiếm ăn.",
        textEn:
          "Much of the old Plain of Reeds was drained for farming, so cranes keep losing feeding grounds.",
        sourceUrl: strategy,
      },
      {
        id: "crane-phu-my",
        trigger: "arrival",
        titleVi: "Cỏ bàng Phú Mỹ",
        titleEn: "Phú Mỹ lepironia",
        textVi:
          "Ở Phú Mỹ, người dân đan túi, nón từ cỏ bàng để có thu nhập mà vẫn giữ đồng cỏ cho sếu.",
        textEn:
          "At Phú Mỹ, villagers weave lepironia bags and hats, earning income while keeping the grassland for cranes.",
        sourceUrl:
          "https://csrwire.com/press-release/ifc-and-icf-win-un-habitat-environmental-award-for-wetland-conservation-project/",
      },
      {
        id: "crane-migration",
        titleVi: "Chia đôi đàn",
        titleEn: "A split population",
        textVi:
          "Sau mùa sinh sản, khoảng một nửa số sếu về Biển Hồ, nửa còn lại về Đồng bằng sông Cửu Long.",
        textEn:
          "After breeding, about half the cranes go to Tonle Sap and the other half to the Mekong Delta.",
        sourceUrl: strategy,
      },
      {
        id: "crane-tram-chim",
        titleVi: "Tràm Chim vắng sếu",
        titleEn: "Tràm Chim falls quiet",
        textVi:
          "Năm 1988, Tràm Chim có hơn 1.000 con sếu. Gần đây, nơi này không còn ghi nhận sếu hoang dã.",
        textEn:
          "Tràm Chim held more than 1,000 cranes in 1988; recently no wild cranes have been recorded there.",
        sourceUrl: strategy,
      },
      {
        id: "crane-status",
        titleVi: "Sắp nguy cấp",
        titleEn: "Vulnerable",
        textVi: "Sếu đầu đỏ được IUCN xếp hạng Sắp nguy cấp (VU).",
        textEn: "The sarus crane is listed as Vulnerable by IUCN.",
        sourceUrl: fieldGuide,
      },
    ],
    takeaways: [
      {
        id: "wildlife-friendly-products",
        textVi:
          "Chọn mua đồ đan cỏ bàng Phú Mỹ và gạo thân thiện với động vật hoang dã.",
        textEn: "Buy Phú Mỹ lepironia handicrafts and wildlife-friendly rice.",
      },
      {
        id: "report-trade",
        textVi:
          "Thấy chim hoang dã, trứng hay chim non bị buôn bán, hãy báo đường dây nóng miễn phí 1800-1522.",
        textEn:
          "Report wild birds, eggs or chicks being traded to the free hotline 1800-1522.",
      },
      {
        id: "fewer-chemicals",
        textVi:
          "Ủng hộ canh tác ít thuốc trừ sâu quanh các vùng đất ngập nước.",
        textEn: "Support low-pesticide farming around wetlands.",
      },
      {
        id: "keep-distance",
        textVi: "Ngắm sếu từ xa, không làm phiền tổ hay đàn đang kiếm ăn.",
        textEn:
          "Watch cranes from afar; never disturb nests or feeding flocks.",
      },
    ],
  };
  return {
    id: "sarus-migration",
    type: "migration-journey",
    version: 1,
    enabled: true,
    titleVi: "Hành trình di cư của sếu",
    titleEn: "The Sarus Crane Migration",
    descriptionVi:
      "Dẫn đàn sếu bay từ Campuchia về đồng cỏ Phú Mỹ: vượt dây điện, tránh ruộng phun thuốc và hạ cánh đào củ năng.",
    descriptionEn:
      "Lead a crane flock from Cambodia to the Phú Mỹ grassland: clear power lines, avoid sprayed fields and land to dig tubers.",
    config: { ...config },
  };
}
