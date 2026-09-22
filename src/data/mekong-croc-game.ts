import type { AnimalGame, EcosystemArcadeConfig } from "@/types/game";

const muiCaMau =
  "https://nbca.gov.vn/du-an-br/khu-du-tru-sinh-quyen/khu-dtsq-mui-ca-mau/";
const ramsar = "https://rsis.ramsar.org/RISapp/files/RISrep/VN2088RIS.pdf";

/** First-party experience content. Animal identity still comes only from Firestore. */
export function buildMekongCrocGame(): AnimalGame {
  const config: EcosystemArcadeConfig = {
    durationSeconds: 210,
    worldWidth: 1536,
    worldHeight: 1024,
    arenaImageUrl: "/images/games/mekong-croc/mangrove-arena.webp",
    atlasImageUrl: "/images/games/mekong-croc/animal-atlas.webp",
    atlasColumns: 4,
    atlasRows: 3,
    playerSpriteIndices: [0, 1, 2],
    stageThresholds: [70, 145],
    adultPreyTarget: 5,
    targetDiscoveries: 6,
    minimumBalance: 55,
    species: [
      {
        id: "prawn",
        nameVi: "Tôm",
        nameEn: "Prawn",
        scientificName: "Macrobrachium rosenbergii",
        role: "prey",
        spriteIndex: 3,
        minimumStage: 1,
        energy: 12,
        points: 18,
        balanceImpact: -1,
        factVi:
          "Tôm là một mắt xích nhỏ nhưng quan trọng, đưa năng lượng từ sinh vật nhỏ hơn lên các loài săn mồi.",
        factEn:
          "Prawns are a small but important link that moves energy up the wetland food web.",
        sourceUrl: muiCaMau,
      },
      {
        id: "mangrove-crab",
        nameVi: "Cua rừng ngập mặn",
        nameEn: "Mangrove crab",
        scientificName: "Scylla paramamosain",
        role: "prey",
        spriteIndex: 4,
        minimumStage: 1,
        energy: 16,
        points: 24,
        balanceImpact: -2,
        factVi:
          "Rễ cây ngập mặn tạo nơi ẩn náu và kiếm ăn cho nhiều loài giáp xác như cua.",
        factEn:
          "Mangrove roots provide shelter and feeding habitat for crustaceans such as crabs.",
        sourceUrl: muiCaMau,
      },
      {
        id: "mudskipper",
        nameVi: "Cá thòi lòi",
        nameEn: "Mudskipper",
        scientificName: "Periophthalmodon schlosseri",
        role: "prey",
        spriteIndex: 5,
        minimumStage: 1,
        energy: 10,
        points: 20,
        balanceImpact: -1,
        factVi:
          "Cá thòi lòi thích nghi với bãi bùn và có thể di chuyển ngoài mặt nước trong thời gian ngắn.",
        factEn:
          "Mudskippers are adapted to mudflats and can move out of the water for short periods.",
        sourceUrl: muiCaMau,
      },
      {
        id: "mullet",
        nameVi: "Cá đối",
        nameEn: "Grey mullet",
        scientificName: "Mugil cephalus",
        role: "prey",
        spriteIndex: 6,
        minimumStage: 2,
        energy: 25,
        points: 34,
        balanceImpact: -3,
        factVi:
          "Bãi bồi và vùng nước nông là nơi ương dưỡng quan trọng của nhiều loài cá non.",
        factEn:
          "Mudflats and shallow water are important nursery areas for many young fish.",
        sourceUrl: muiCaMau,
      },
      {
        id: "water-monitor",
        nameVi: "Kỳ đà hoa",
        nameEn: "Asian water monitor",
        scientificName: "Varanus salvator",
        role: "rival",
        spriteIndex: 7,
        minimumStage: 3,
        energy: 0,
        points: 0,
        balanceImpact: -3,
        factVi:
          "Kỳ đà hoa cũng là loài săn mồi. Nhiều loài săn mồi có thể cùng chia sẻ một sinh cảnh.",
        factEn:
          "Asian water monitors are predators too. Several predators can share the same habitat.",
        sourceUrl: muiCaMau,
      },
      {
        id: "little-egret",
        nameVi: "Cò trắng",
        nameEn: "Little egret",
        scientificName: "Egretta garzetta",
        role: "observe",
        spriteIndex: 8,
        minimumStage: 1,
        energy: 0,
        points: 28,
        balanceImpact: 5,
        factVi:
          "Chim nước thường tìm thức ăn ở vùng nước nông, nơi cá và động vật nhỏ tập trung.",
        factEn:
          "Waterbirds often forage in shallow water where fish and small animals gather.",
        sourceUrl: muiCaMau,
      },
      {
        id: "small-clawed-otter",
        nameVi: "Rái cá vuốt bé",
        nameEn: "Asian small-clawed otter",
        scientificName: "Aonyx cinereus",
        role: "observe",
        spriteIndex: 9,
        minimumStage: 1,
        energy: 0,
        points: 40,
        balanceImpact: 7,
        factVi:
          "Rái cá vuốt bé được ghi nhận trong hồ sơ Ramsar của Vườn quốc gia Mũi Cà Mau.",
        factEn:
          "Asian small-clawed otters are recorded in the Ramsar information for Mui Ca Mau National Park.",
        sourceUrl: ramsar,
      },
      {
        id: "fishing-cat",
        nameVi: "Mèo cá",
        nameEn: "Fishing cat",
        scientificName: "Prionailurus viverrinus",
        role: "observe",
        spriteIndex: 10,
        minimumStage: 1,
        energy: 0,
        points: 50,
        balanceImpact: 9,
        factVi:
          "Mèo cá là loài thú gắn với đất ngập nước và được ghi nhận tại Mũi Cà Mau.",
        factEn:
          "Fishing cats are wetland-associated mammals recorded at Mui Ca Mau.",
        sourceUrl: ramsar,
      },
      {
        id: "wild-boar",
        nameVi: "Lợn rừng",
        nameEn: "Wild boar",
        scientificName: "Sus scrofa",
        role: "hazard",
        spriteIndex: 11,
        minimumStage: 3,
        energy: 0,
        points: 0,
        balanceImpact: -4,
        factVi:
          "Lợn rừng được ghi nhận trong khu vực Mũi Cà Mau, nhưng là mục tiêu quá lớn đối với cá sấu non.",
        factEn:
          "Wild boar are recorded in the Mui Ca Mau area, but are far too large for a juvenile crocodile.",
        sourceUrl: ramsar,
      },
    ],
  };

  return {
    id: "mekong-ecosystem-arcade",
    type: "ecosystem-arcade",
    version: 1,
    enabled: true,
    titleVi: "Cá sấu hoa cà: Cân bằng Mekong",
    titleEn: "Saltwater Crocodile: Mekong Balance",
    descriptionVi:
      "Lớn lên trong rừng ngập mặn, nhận biết các loài và giữ lưới thức ăn cân bằng trong một lượt chơi ngắn.",
    descriptionEn:
      "Grow through a mangrove wetland, identify wildlife and keep the food web balanced in a short arcade run.",
    config: config as unknown as Record<string, unknown>,
  };
}
