import type { Park } from "@/types/park";
import type { ParkAnimalRecord, SightingLog } from "@/types/parkAnimalRecord";

/**
 * Seed data thí điểm cho Giai đoạn 3 (Vườn đối tác) — Vườn Quốc gia Tràm Chim,
 * Đồng Tháp. Ảnh minh hoạ isometric hiện dùng placeholder Unsplash; content
 * team cần thay bằng ảnh minh hoạ thật (Cloudinary) qua CMS khi có.
 */

const PARK_ILLUSTRATED_MAP =
  "https://images.unsplash.com/photo-1500534623283-312aade485b7?w=1600&q=80";
const PARK_HERO_IMAGE =
  "https://res.cloudinary.com/qs1ntmt1/image/upload/v1785571572/images_xxat4i.jpg";
const SIGHTING_PHOTO_PLACEHOLDER =
  "https://images.unsplash.com/photo-1444464666168-49d633b86797?w=800&q=80";

export const SEED_PARKS: Park[] = [
  {
    slug: "tram-chim",
    nameVi: "Vườn Quốc gia Tràm Chim",
    nameEn: "Tram Chim National Park",
    type: "national_park",
    partnerOrgName: "Ban Quản lý Vườn Quốc gia Tràm Chim",
    regionSlug: "dong-thap",
    lat: 10.7167,
    lng: 105.5667,
    heroImage: PARK_HERO_IMAGE,
    illustratedMapImage: PARK_ILLUSTRATED_MAP,
    descriptionVi:
      "Vùng đất ngập nước Ramsar rộng hơn 7.300ha tại huyện Tam Nông, Đồng Tháp — sinh cảnh quan trọng nhất còn lại của Sếu đầu đỏ tại Việt Nam và nơi trú ngụ của hàng chục loài chim nước quý hiếm.",
    descriptionEn:
      "A 7,300+ hectare Ramsar wetland in Tam Nong, Dong Thap — the most important remaining habitat for the Sarus Crane in Vietnam and home to dozens of rare waterbird species.",
    zones: [
      {
        id: "khu-a1",
        nameVi: "Khu A1 — Đồng cỏ ngập nước",
        nameEn: "Zone A1 — Flooded Grassland",
        hotspot: { xPct: 32, yPct: 62 },
        center: { lat: 10.7091, lng: 105.5384 },
        habitatDescriptionVi:
          "Đồng cỏ năn kim (Eleocharis) ngập nước theo mùa — bãi ăn chính của Sếu đầu đỏ vào mùa khô, cần mực nước 10–30cm để năn kim phát triển củ làm thức ăn.",
        habitatDescriptionEn:
          "Seasonally flooded Eleocharis grassland — the Sarus Crane's primary dry-season feeding ground, requiring 10–30cm water depth for tuber growth.",
        animalSlugs: ["seu-dau-do"],
      },
      {
        id: "khu-rung-tram",
        nameVi: "Khu rừng Tràm ngập nước",
        nameEn: "Melaleuca Wetland Forest",
        hotspot: { xPct: 68, yPct: 38 },
        center: { lat: 10.7234, lng: 105.5712 },
        habitatDescriptionVi:
          "Rừng tràm ngập nước quanh năm — nơi làm tổ và trú ngụ của các loài cò, giang sen và bồ nông.",
        habitatDescriptionEn:
          "Year-round flooded melaleuca forest — nesting and roosting grounds for storks, painted storks and pelicans.",
        animalSlugs: ["giang-sen", "co-oc", "bo-nong-chan-xam"],
      },
    ],
    animalSlugs: ["seu-dau-do", "giang-sen", "co-oc", "bo-nong-chan-xam"],
    visitorInfo: {
      openHours: "6:00 – 17:00 hằng ngày",
      ticketInfoVi:
        "40.000đ/người lớn — vé thuyền tham quan tính riêng theo tuyến.",
      ticketInfoEn: "~40,000 VND/adult — boat tour ticketed separately.",
      howToVisitVi:
        "Cách TP. Cao Lãnh khoảng 45km theo ĐT844; nên đặt tour thuyền trước qua Trung tâm Du lịch Tràm Chim, đặc biệt mùa Sếu về (tháng 12 – tháng 5).",
      howToVisitEn:
        "About 45km from Cao Lanh City via DT844; book boat tours in advance via the Tram Chim Tourism Center, especially during crane season (Dec–May).",
      estimatedMonthlyVisitors: 3200,
    },
    onlineInteraction: {
      virtualTourEnabled: false,
      liveChatContext:
        "Vườn Quốc gia Tràm Chim (Đồng Tháp) là vùng đất ngập nước Ramsar, sinh cảnh chính của Sếu đầu đỏ tại Việt Nam, quản lý bởi Ban Quản lý VQG Tràm Chim.",
    },
    ecoTours: [
      {
        name: "Tour thuyền ngắm Sếu đầu đỏ mùa khô",
        partner: "Trung tâm Du lịch Sinh thái Tràm Chim",
        affiliateUrl: "https://vqgtramchim.dongthap.gov.vn",
        discountInfo: "Giảm 10% cho nhóm có Eneden Passport",
      },
    ],
    status: "active",
  },
];

export const SEED_PARK_ANIMAL_RECORDS: ParkAnimalRecord[] = [
  {
    id: "tram-chim_seu-dau-do",
    parkSlug: "tram-chim",
    animalSlug: "seu-dau-do",
    zoneId: "khu-a1",
    populationCount: 18,
    populationHistory: [
      { date: "2024-01-15", count: 32 },
      { date: "2025-01-15", count: 24 },
      { date: "2026-01-15", count: 18 },
    ],
    growthBreakdown: { adult: 15, juvenile: 2, newborn: 1 },
    healthStatus: "monitoring",
    healthNotesVi:
      "Số cá thể về trú đông giảm so với các năm trước; đàn hiện tại khỏe mạnh nhưng cần theo dõi sát mực nước và nguồn thức ăn tự nhiên.",
    healthNotesEn:
      "Wintering numbers have declined compared to previous years; the current flock is healthy but requires close monitoring of water levels and natural food supply.",
    localThreats: [
      "Mực nước Khu A1 điều tiết chưa tối ưu khiến năn kim (thức ăn chính) phát triển kém",
      "Cháy đồng cỏ vào mùa khô",
      "Áp lực canh tác nông nghiệp từ vùng đệm lân cận",
    ],
    habitatNotesVi:
      "Đồng cỏ ngập nước theo mùa, cần duy trì mực nước 10–30cm để năn kim (Eleocharis) phát triển củ — nguồn thức ăn chính của sếu.",
    habitatNotesEn:
      "Seasonally flooded grassland; requires 10–30cm water depth for Eleocharis tuber growth, the crane's main food source.",
    lastUpdatedBy: "Phòng Khoa học & Bảo tồn — VQG Tràm Chim",
    lastUpdatedAt: "2026-06-20T08:00:00+07:00",
    markerLat: 10.7082,
    markerLng: 105.5371,
  },
  {
    id: "tram-chim_giang-sen",
    parkSlug: "tram-chim",
    animalSlug: "giang-sen",
    zoneId: "khu-rung-tram",
    populationCount: 210,
    populationHistory: [
      { date: "2025-06-15", count: 180 },
      { date: "2026-06-15", count: 210 },
    ],
    growthBreakdown: { adult: 150, juvenile: 40, newborn: 20 },
    healthStatus: "healthy",
    healthNotesVi: "Đàn sinh sản ổn định, quần thể tăng nhẹ so với năm trước.",
    healthNotesEn:
      "Breeding colony stable; population slightly up year-on-year.",
    localThreats: [
      "Săn bắt trứng/chim non trái phép ở vùng đệm",
      "Sạt lở khu vực làm tổ vào mùa mưa",
    ],
    habitatNotesVi:
      "Làm tổ theo bầy trên cây tràm ngập nước; cần giữ mực nước ổn định quanh khu tổ trong mùa sinh sản.",
    habitatNotesEn:
      "Colonial nesting on flooded melaleuca trees; requires stable water levels around nesting sites during breeding season.",
    lastUpdatedBy: "Phòng Khoa học & Bảo tồn — VQG Tràm Chim",
    lastUpdatedAt: "2026-06-20T08:00:00+07:00",
    markerLat: 10.7251,
    markerLng: 105.5695,
  },
  {
    id: "tram-chim_co-oc",
    parkSlug: "tram-chim",
    animalSlug: "co-oc",
    zoneId: "khu-rung-tram",
    populationCount: 850,
    populationHistory: [{ date: "2026-06-15", count: 850 }],
    growthBreakdown: { adult: 600, juvenile: 200, newborn: 50 },
    healthStatus: "healthy",
    healthNotesVi:
      "Loài phổ biến nhất trong vườn, quần thể dồi dào và ổn định.",
    healthNotesEn:
      "Most abundant species in the park; population healthy and stable.",
    localThreats: [
      "Ô nhiễm nguồn nước từ thuốc bảo vệ thực vật ở vùng đệm nông nghiệp",
    ],
    habitatNotesVi:
      "Kiếm ăn ở vùng nước nông quanh rừng tràm, làm tổ theo bầy lớn.",
    habitatNotesEn:
      "Feeds in shallow water around melaleuca forest; nests in large colonies.",
    lastUpdatedBy: "Phòng Khoa học & Bảo tồn — VQG Tràm Chim",
    lastUpdatedAt: "2026-05-10T08:00:00+07:00",
    markerLat: 10.7218,
    markerLng: 105.5738,
  },
  {
    id: "tram-chim_bo-nong-chan-xam",
    parkSlug: "tram-chim",
    animalSlug: "bo-nong-chan-xam",
    zoneId: "khu-rung-tram",
    populationCount: 34,
    populationHistory: [
      { date: "2025-06-15", count: 38 },
      { date: "2026-06-15", count: 34 },
    ],
    growthBreakdown: { adult: 30, juvenile: 4, newborn: 0 },
    healthStatus: "needs_rescue",
    healthNotesVi:
      "1 cá thể trưởng thành bị mắc lưới cước tại khu vực lõi, đang được cứu hộ tại Trạm cứu hộ động vật hoang dã Đồng Tháp; phần còn lại của đàn khỏe mạnh.",
    healthNotesEn:
      "One adult individual was found entangled in fishing line in the core zone and is currently under rescue care at the Dong Thap Wildlife Rescue Station; the rest of the flock is healthy.",
    localThreats: [
      "Mắc lưới/dây câu của người dân đánh bắt cá trái phép trong vùng lõi",
      "Suy giảm nguồn cá thức ăn do khai thác quá mức",
    ],
    habitatNotesVi:
      "Trú ngụ và kiếm ăn quanh các kênh nước sâu trong rừng tràm.",
    habitatNotesEn:
      "Roosts and feeds around deep-water channels within the melaleuca forest.",
    lastUpdatedBy: "Trạm cứu hộ động vật hoang dã Đồng Tháp",
    lastUpdatedAt: "2026-06-25T08:00:00+07:00",
    markerLat: 10.7195,
    markerLng: 105.576,
  },
];

/** Sub-collection parkAnimalRecords/{id}/sightings — keyed bởi ParkAnimalRecord.id */
export const SEED_SIGHTING_LOGS: Record<string, SightingLog[]> = {
  "tram-chim_seu-dau-do": [
    {
      id: "sighting-1",
      dateObserved: "2026-06-18",
      zoneId: "khu-a1",
      photoUrl: SIGHTING_PHOTO_PLACEHOLDER,
      confirmedBy: "Kiểm lâm Nguyễn Văn A",
      status: "confirmed",
      noteVi: "Ghi nhận 6 cá thể kiếm ăn tại Đồng A1 lúc 6h sáng.",
      noteEn: "6 individuals observed foraging at Zone A1 at 6am.",
    },
    {
      id: "sighting-2",
      dateObserved: "2026-05-02",
      zoneId: "khu-a1",
      photoUrl: SIGHTING_PHOTO_PLACEHOLDER,
      confirmedBy: "Kiểm lâm Trần Thị B",
      status: "confirmed",
      noteVi: "Ghi nhận 4 cá thể, trong đó có 1 cá thể non.",
      noteEn: "4 individuals observed, including 1 juvenile.",
    },
  ],
  "tram-chim_giang-sen": [
    {
      id: "sighting-1",
      dateObserved: "2026-06-10",
      zoneId: "khu-rung-tram",
      photoUrl: SIGHTING_PHOTO_PLACEHOLDER,
      confirmedBy: "Kiểm lâm Lê Văn C",
      status: "confirmed",
      noteVi: "Bầy làm tổ hoạt động bình thường, ước tính 45 tổ.",
      noteEn: "Nesting colony active as normal, an estimated 45 nests.",
    },
  ],
  "tram-chim_co-oc": [],
  "tram-chim_bo-nong-chan-xam": [
    {
      id: "sighting-1",
      dateObserved: "2026-06-24",
      zoneId: "khu-rung-tram",
      photoUrl: SIGHTING_PHOTO_PLACEHOLDER,
      confirmedBy: "Trạm cứu hộ động vật hoang dã Đồng Tháp",
      status: "injured",
      noteVi: "Phát hiện 1 cá thể mắc lưới cước, đã đưa về trạm cứu hộ.",
      noteEn:
        "1 individual found entangled in fishing line, transferred to rescue station.",
    },
    {
      id: "sighting-2",
      dateObserved: "2026-05-30",
      zoneId: "khu-rung-tram",
      photoUrl: SIGHTING_PHOTO_PLACEHOLDER,
      confirmedBy: "Kiểm lâm Nguyễn Văn A",
      status: "confirmed",
      noteVi: "Ghi nhận đàn 33 cá thể trú ngụ bình thường.",
      noteEn: "Flock of 33 individuals observed roosting normally.",
    },
  ],
};
