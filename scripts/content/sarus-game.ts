import type { AnimalGame, PhotoSafariConfig } from "../../src/types/game";

const species = "https://savingcranes.org/species/sarus-crane/";
const sedges =
  "https://savingcranes.org/news/resources/notes-from-the-president-using-eco-rice-to-protect-sarus-crane-habitats-in-myanmar/";

/** Deployment content only. Never imported into application/catalog code. */
export function buildSarusGame(
  backgroundUrl: string,
  spriteUrl: string,
): AnimalGame {
  const config: PhotoSafariConfig = {
    width: 1536,
    height: 1024,
    backgroundUrl,
    spriteUrl,
    frames: [
      { x: 210, y: 10, width: 225, height: 595 },
      { x: 837, y: 10, width: 225, height: 595 },
      { x: 210, y: 637, width: 225, height: 595 },
      { x: 837, y: 637, width: 225, height: 595 },
    ],
    birdWidth: 18,
    birdHeight: 48,
    minRatio: 0.2,
    maxRatio: 0.55,
    scareDelay: 0.6,
    calmDelay: 3,
    walkSpeed: 12,
    fleeSpeed: 65,
    zones: [
      {
        id: "sedge",
        nameVi: "Bãi năng",
        nameEn: "Sedge meadow",
        x: 70,
        y: 65,
        width: 620,
        height: 355,
      },
      {
        id: "marsh",
        nameVi: "Đầm lầy nông",
        nameEn: "Shallow marsh",
        x: 850,
        y: 55,
        width: 605,
        height: 355,
      },
      {
        id: "grassland",
        nameVi: "Đồng cỏ ngập theo mùa",
        nameEn: "Seasonal wet grassland",
        x: 60,
        y: 580,
        width: 670,
        height: 360,
      },
      {
        id: "bamboo",
        nameVi: "Vùng cây ven đầm",
        nameEn: "Wetland woodland",
        x: 1010,
        y: 620,
        width: 410,
        height: 305,
      },
    ],
    birds: [
      {
        id: "sarus-1",
        zoneId: "sedge",
        factId: "tubers",
        path: [
          { x: 190, y: 155 },
          { x: 340, y: 170 },
          { x: 300, y: 250 },
        ],
      },
      {
        id: "sarus-2",
        zoneId: "sedge",
        factId: "diet",
        path: [
          { x: 510, y: 260 },
          { x: 620, y: 340 },
          { x: 440, y: 350 },
        ],
      },
      {
        id: "sarus-3",
        zoneId: "marsh",
        factId: "plumage",
        path: [
          { x: 930, y: 135 },
          { x: 1080, y: 190 },
          { x: 1020, y: 255 },
        ],
      },
      {
        id: "sarus-4",
        zoneId: "marsh",
        factId: "range",
        path: [
          { x: 1230, y: 235 },
          { x: 1360, y: 285 },
          { x: 1290, y: 360 },
        ],
      },
      {
        id: "sarus-5",
        zoneId: "grassland",
        factId: "calls",
        path: [
          { x: 180, y: 660 },
          { x: 290, y: 730 },
          { x: 220, y: 835 },
        ],
      },
      {
        id: "sarus-6",
        zoneId: "grassland",
        factId: "wetlands",
        path: [
          { x: 465, y: 750 },
          { x: 630, y: 845 },
          { x: 500, y: 875 },
        ],
      },
    ],
    facts: [
      {
        id: "tubers",
        textVi:
          "Củ của các loài cỏ năng (Eleocharis) là một nguồn thức ăn của Sếu. Những bãi năng trong đất ngập nước có ý nghĩa đối với việc kiếm ăn của chúng.",
        textEn:
          "Tubers of Eleocharis sedges are a food source for Sarus Cranes. Wetland sedge meadows provide feeding habitat.",
        sourceUrl: sedges,
      },
      {
        id: "diet",
        textVi:
          "Sếu không chỉ ăn thực vật. Thức ăn của chúng còn có côn trùng, động vật không xương sống và động vật có xương sống nhỏ.",
        textEn:
          "Sarus Cranes eat more than plants: their diet also includes insects, invertebrates and small vertebrates.",
        sourceUrl: species,
      },
      {
        id: "plumage",
        textVi:
          "Sếu trưởng thành có bộ lông xám nhạt; phần lớn đầu và cổ trên mang lớp da đỏ đặc trưng.",
        textEn:
          "Adult Sarus Cranes have pale grey plumage and distinctive red skin over much of the head and upper neck.",
        sourceUrl: species,
      },
      {
        id: "range",
        textVi:
          "Sếu đầu đỏ phương Đông hiện diện ở Việt Nam, Campuchia, Lào và Myanmar.",
        textEn:
          "Eastern Sarus Cranes occur in Vietnam, Cambodia, Laos and Myanmar.",
        sourceUrl: species,
      },
      {
        id: "calls",
        textVi:
          "Một đôi Sếu có thể cùng cất tiếng gọi để củng cố sự gắn kết và bảo vệ lãnh thổ.",
        textEn:
          "A pair of Sarus Cranes can call together to reinforce their bond and defend their territory.",
        sourceUrl: species,
      },
      {
        id: "wetlands",
        textVi:
          "Mất đất ngập nước và sự quấy nhiễu của con người là những mối đe dọa đối với Sếu. Giữ gìn nơi sống là một phần quan trọng của bảo tồn.",
        textEn:
          "Wetland loss and human disturbance threaten Sarus Cranes. Protecting their habitat is an essential part of conservation.",
        sourceUrl: species,
      },
    ],
  };
  return {
    id: "sarus-photo-safari",
    type: "photo-safari",
    version: 1,
    enabled: true,
    titleVi: "Ống kính tìm Sếu",
    titleEn: "Through the crane's lens",
    descriptionVi:
      "Tìm sáu con Sếu giữa miền đất ngập nước và ghi lại những khoảnh khắc thật gần thiên nhiên.",
    descriptionEn:
      "Find six cranes among the wetlands and collect photographs and wildlife facts.",
    config: config as unknown as Record<string, unknown>,
  };
}
