import type { AnimalGame, MigrationJourneyConfig } from "@/types/game";

const strategy =
  "https://savingcranes.org/wp-content/uploads/2024/10/crane_conservation_strategy_sarus_crane.pdf";
const fieldGuide = "https://savingcranes.org/species-field-guide/sarus-crane/";

/** First-party publication content. Animal identity still comes only from Firestore. */
export function buildSarusMigrationGame(): AnimalGame {
  const config: MigrationJourneyConfig = {
    startId: "preah-vihear",
    goalId: "phu-my",
    flockSize: 12,
    minSurvivors: 7,
    days: 14,
    stops: [
      {
        id: "preah-vihear",
        nameVi: "Preah Vihear",
        nameEn: "Preah Vihear",
        x: 48,
        y: 9,
        food: 1,
        water: 1,
        threatIds: [],
        factId: "crane-breeding-cambodia",
      },
      {
        id: "ang-trapeang-thmor",
        nameVi: "Ang Trapeang Thmor",
        nameEn: "Ang Trapeang Thmor",
        x: 21,
        y: 22,
        food: 3,
        water: 3,
        threatIds: ["poisoning"],
        factId: "crane-key-dry-season-sites",
      },
      {
        id: "tonle-sap",
        nameVi: "Vùng ngập Biển Hồ",
        nameEn: "Tonle Sap floodplain",
        x: 24,
        y: 40,
        food: 2,
        water: 3,
        threatIds: ["egg-collection", "poisoning"],
        factId: "crane-seasonal-migration",
      },
      {
        id: "mekong-ricefields",
        nameVi: "Đồng lúa ven sông Mekong",
        nameEn: "Mekong rice fields",
        x: 68,
        y: 36,
        food: 2,
        water: 2,
        threatIds: ["power-lines", "poisoning"],
        factId: "crane-wetland-loss",
      },
      {
        id: "boeung-prek-lapouv",
        nameVi: "Boeung Prek Lapouv",
        nameEn: "Boeung Prek Lapouv",
        x: 50,
        y: 62,
        food: 3,
        water: 2,
        threatIds: ["encroachment", "poisoning"],
        factId: "crane-cambodia-reserves",
      },
      {
        id: "anlung-pring",
        nameVi: "Anlung Pring",
        nameEn: "Anlung Pring",
        x: 24,
        y: 72,
        food: 2,
        water: 2,
        threatIds: ["power-lines"],
        factId: "crane-diet-eleocharis",
      },
      {
        id: "tram-chim",
        nameVi: "Tràm Chim",
        nameEn: "Tràm Chim",
        x: 78,
        y: 70,
        food: 1,
        water: 3,
        threatIds: ["water-regime", "encroachment"],
        factId: "crane-tram-chim-decline",
      },
      {
        id: "phu-my",
        nameVi: "Phú Mỹ – Kiên Lương",
        nameEn: "Phú Mỹ – Kiên Lương",
        x: 40,
        y: 88,
        food: 3,
        water: 2,
        threatIds: [],
        factId: "crane-phu-my-weaving",
      },
    ],
    routes: [
      { from: "preah-vihear", to: "ang-trapeang-thmor", days: 3 },
      { from: "preah-vihear", to: "tonle-sap", days: 3 },
      { from: "preah-vihear", to: "mekong-ricefields", days: 4 },
      { from: "ang-trapeang-thmor", to: "tonle-sap", days: 2 },
      { from: "tonle-sap", to: "boeung-prek-lapouv", days: 3 },
      { from: "tonle-sap", to: "anlung-pring", days: 4 },
      { from: "mekong-ricefields", to: "boeung-prek-lapouv", days: 2 },
      { from: "mekong-ricefields", to: "tram-chim", days: 3 },
      { from: "boeung-prek-lapouv", to: "anlung-pring", days: 2 },
      { from: "boeung-prek-lapouv", to: "tram-chim", days: 3 },
      { from: "boeung-prek-lapouv", to: "phu-my", days: 3 },
      { from: "anlung-pring", to: "phu-my", days: 2 },
      { from: "tram-chim", to: "phu-my", days: 4 },
    ],
    threats: [
      {
        id: "power-lines",
        nameVi: "Va chạm đường dây điện",
        nameEn: "Power-line collisions",
        risk: 0.5,
        loss: 3,
        factId: "crane-power-lines",
      },
      {
        id: "poisoning",
        nameVi: "Hoá chất nông nghiệp và bả độc",
        nameEn: "Farm chemicals and poison baits",
        risk: 0.45,
        loss: 3,
        factId: "crane-poisoning",
      },
      {
        id: "egg-collection",
        nameVi: "Săn bắt, lấy trứng và chim non",
        nameEn: "Hunting and taking eggs and chicks",
        risk: 0.5,
        loss: 3,
        factId: "crane-egg-collection",
      },
      {
        id: "encroachment",
        nameVi: "Lấn chiếm đất ngập nước",
        nameEn: "Wetland encroachment",
        risk: 0.4,
        loss: 3,
        factId: "crane-cambodia-reserves",
      },
      {
        id: "water-regime",
        nameVi: "Giữ nước quanh năm, đồng cỏ năng suy thoái",
        nameEn: "Year-round flooding degrades sedge grassland",
        risk: 0.5,
        loss: 1,
        factId: "crane-water-regime",
      },
    ],
    facts: [
      {
        id: "crane-status",
        textVi:
          "Sếu đầu đỏ được IUCN xếp hạng Sắp nguy cấp (VU) và nằm trong Phụ lục II của CITES.",
        textEn:
          "The sarus crane is listed as Vulnerable by IUCN and is on CITES Appendix II.",
        sourceUrl: fieldGuide,
      },
      {
        id: "crane-breeding-cambodia",
        textVi:
          "Sếu phương Đông sinh sản chủ yếu trên các đồng cỏ ngập tạm thời giữa rừng khộp ở bắc và đông bắc Campuchia, đặc biệt là Preah Vihear. Mùa làm tổ kéo dài từ tháng 7 đến tháng 9.",
        textEn:
          "Eastern sarus cranes breed mainly in seasonally flooded grassland inside open dipterocarp forest in north and north-east Cambodia, especially Preah Vihear. Nesting runs from July to September.",
        sourceUrl: strategy,
      },
      {
        id: "crane-seasonal-migration",
        textVi:
          "Sau mùa sinh sản, khoảng một nửa quần thể bay về vùng ngập Biển Hồ (Tonle Sap), nửa còn lại về Đồng bằng sông Cửu Long.",
        textEn:
          "After breeding, about half the population moves to the Tonle Sap floodplain and the other half to the Mekong Delta.",
        sourceUrl: strategy,
      },
      {
        id: "crane-key-dry-season-sites",
        textVi:
          "Ang Trapeang Thmor, Boeung Prek Lapouv và Anlung Pring thường có hơn 200–300 con sếu từ tháng 1 đến tháng 3. Các điểm ở Việt Nam như Phú Mỹ, Kiên Lương và Tràm Chim chỉ còn đón số lượng ít hơn.",
        textEn:
          "Ang Trapeang Thmor, Boeung Prek Lapouv and Anlung Pring often hold more than 200–300 cranes from January to March. Vietnamese sites such as Phú Mỹ, Kiên Lương and Tràm Chim now host fewer birds.",
        sourceUrl: strategy,
      },
      {
        id: "crane-diet-eleocharis",
        textVi:
          "Sếu dùng mỏ đào củ cỏ năng (Eleocharis) trong các đồng cỏ ngập theo mùa. Ở Tràm Chim, củ năng kim được xem là nguồn thức ăn chính của sếu.",
        textEn:
          "Cranes dig up spike-rush (Eleocharis) tubers in seasonally flooded grassland. At Tràm Chim, these tubers are considered their main food.",
        sourceUrl:
          "https://vjs.ac.vn/index.php/vjbio/article/download/15908/384732/408393",
      },
      {
        id: "crane-tram-chim-decline",
        textVi:
          "Tràm Chim từng là điểm trú mùa khô quan trọng nhất, với hơn 1.000 con sếu năm 1988. Con số này đã giảm xuống khoảng 100 con hoặc ít hơn, và gần đây không còn ghi nhận sếu hoang dã.",
        textEn:
          "Tràm Chim was once the premier dry-season site, with more than 1,000 cranes in 1988. Numbers fell to around 100 or fewer, and recently no wild cranes have been recorded.",
        sourceUrl: strategy,
      },
      {
        id: "crane-wetland-loss",
        textVi:
          "Phần lớn Đồng Tháp Mười xưa đã bị tháo khô để làm nông nghiệp. Chế độ thuỷ văn thay đổi làm suy thoái các vùng đất ngập nước còn lại, khiến ngày càng ít sếu về đồng bằng.",
        textEn:
          "Vast areas of the former Plain of Reeds were drained for farming. Changed hydrology degraded the remaining wetlands, so fewer cranes use the delta.",
        sourceUrl: strategy,
      },
      {
        id: "crane-power-lines",
        textVi:
          "Va chạm với dây điện và hàng rào kẽm gai là một nguyên nhân gây chết cho sếu đầu đỏ.",
        textEn:
          "Collisions with power lines and barbed-wire fences kill sarus cranes.",
        sourceUrl: fieldGuide,
      },
      {
        id: "crane-poisoning",
        textVi:
          "Sếu có thể bị nhiễm độc do hoá chất phun trên cây trồng, và do bả độc người ta dùng để săn chim nước.",
        textEn:
          "Cranes can be poisoned by chemicals sprayed on crops and by poison baits used to hunt waterbirds.",
        sourceUrl: strategy,
      },
      {
        id: "crane-egg-collection",
        textVi:
          "Ở Campuchia, việc lấy trứng và bắt chim non để ăn hoặc buôn bán diễn ra phổ biến. Người dân được thuê canh tổ để bảo vệ thế hệ sếu mới.",
        textEn:
          "In Cambodia, taking eggs and chicks for food and trade is common. Local guardians are hired to protect nests.",
        sourceUrl: strategy,
      },
      {
        id: "crane-cambodia-reserves",
        textVi:
          "Boeung Prek Lapouv và Kampong Trach cùng đón hơn 300 con sếu vào mùa khô, hơn 20% quần thể khu vực. Nơi đây chịu sức ép từ lấn chiếm nông nghiệp, hoá chất, đánh bắt cá sai cách, thay đổi thuỷ văn và đốt lửa.",
        textEn:
          "Boeung Prek Lapouv and Kampong Trach host more than 300 cranes in the dry season, over 20% of the regional population. They face farm encroachment, agro-chemicals, harmful fishing, changed hydrology and fire.",
        sourceUrl:
          "https://www.wwt.org.uk/about-us/news/wwt-wins-funding-for-sarus-crane-reserves-in-cambodia",
      },
      {
        id: "crane-water-regime",
        textVi:
          "Ở Tràm Chim, việc giữ nước gần như quanh năm để chống cháy rừng tràm đã làm xáo trộn hệ sinh thái và ảnh hưởng tới đồng cỏ năng, nơi sếu ưa thích.",
        textEn:
          "At Tràm Chim, holding floodwater almost all year to prevent melaleuca fires upset the ecosystem and harmed the Eleocharis grassland cranes prefer.",
        sourceUrl:
          "https://vietnamnews.vn/environment/462218/tram-chim-park-needs-better-water-fire-management-to-conserve-eco-system-experts.html",
      },
      {
        id: "crane-phu-my-weaving",
        textVi:
          "Từ năm 2003, Quỹ Bảo tồn Sếu Quốc tế (ICF) và IFC hỗ trợ người dân Phú Mỹ đan túi, nón từ cỏ bàng. Người dân có thu nhập, còn đồng cỏ được giữ lại cho sếu.",
        textEn:
          "Since 2003, the International Crane Foundation and IFC have helped Phú Mỹ villagers weave bags and hats from lepironia grass, earning income while keeping the grassland for cranes.",
        sourceUrl:
          "https://csrwire.com/press-release/ifc-and-icf-win-un-habitat-environmental-award-for-wetland-conservation-project/",
      },
      {
        id: "crane-reintroduction",
        textVi:
          "Dự án 2022–2032 đặt mục tiêu thả 100 con sếu về Tràm Chim. Những cá thể đầu tiên từ Thái Lan đã về Đồng Tháp vào tháng 4/2025.",
        textEn:
          "A 2022–2032 project aims to release 100 cranes at Tràm Chim. The first birds from Thailand arrived in Đồng Tháp in April 2025.",
        sourceUrl:
          "https://en.vietnamplus.vn/six-sarus-cranes-from-thailand-arrive-in-dong-thap-post347154.vnp",
      },
    ],
    questions: [
      {
        questionVi: "Sếu đầu đỏ phương Đông sinh sản chủ yếu ở đâu?",
        questionEn: "Where do most Eastern sarus cranes breed?",
        factRevealVi:
          "Sếu làm tổ trên các đồng cỏ ngập tạm thời giữa rừng khộp ở bắc và đông bắc Campuchia, rồi mới bay về Biển Hồ và Đồng bằng sông Cửu Long vào mùa khô.",
        factRevealEn:
          "They nest in seasonally flooded grassland in north and north-east Cambodia, then move to Tonle Sap and the Mekong Delta for the dry season.",
        options: [
          {
            textVi: "Bắc Campuchia",
            textEn: "Northern Cambodia",
            correct: true,
          },
          { textVi: "Tràm Chim", textEn: "Tràm Chim", correct: false },
          {
            textVi: "Ven biển Cà Mau",
            textEn: "Coastal Cà Mau",
            correct: false,
          },
        ],
      },
      {
        questionVi: "Thức ăn chính của sếu ở Tràm Chim là gì?",
        questionEn: "What is the cranes' main food at Tràm Chim?",
        factRevealVi:
          "Sếu đào củ cỏ năng (Eleocharis). Vì vậy, giữ được đồng cỏ năng ngập theo mùa là giữ được nguồn thức ăn cho sếu.",
        factRevealEn:
          "Cranes dig Eleocharis tubers, so protecting seasonally flooded sedge grassland protects their food.",
        options: [
          { textVi: "Hạt lúa", textEn: "Rice grains", correct: false },
          { textVi: "Củ cỏ năng", textEn: "Spike-rush tubers", correct: true },
          { textVi: "Hạt tràm", textEn: "Melaleuca seeds", correct: false },
        ],
      },
      {
        questionVi: "Năm 1988, Tràm Chim ghi nhận khoảng bao nhiêu con sếu?",
        questionEn: "About how many cranes were counted at Tràm Chim in 1988?",
        factRevealVi:
          "Hơn 1.000 con. Sau đó số lượng giảm mạnh, và gần đây không còn ghi nhận sếu hoang dã. Một dự án đang thả sếu từ Thái Lan để đưa loài này trở lại.",
        factRevealEn:
          "More than 1,000. Numbers then crashed and no wild cranes have been recorded recently; a project is now releasing cranes from Thailand.",
        options: [
          { textVi: "Khoảng 50 con", textEn: "About 50", correct: false },
          { textVi: "Hơn 1.000 con", textEn: "More than 1,000", correct: true },
          {
            textVi: "Khoảng 10.000 con",
            textEn: "About 10,000",
            correct: false,
          },
        ],
      },
      {
        questionVi:
          "Đâu KHÔNG phải mối đe doạ đã được ghi nhận với sếu đầu đỏ?",
        questionEn:
          "Which of these is NOT a documented threat to sarus cranes?",
        factRevealVi:
          "Va chạm dây điện, nhiễm độc hoá chất và việc lấy trứng, chim non đều là mối đe doạ thật. Chúng đều do con người gây ra.",
        factRevealEn:
          "Power lines, poisoning and egg collection are all real, human-caused threats.",
        options: [
          {
            textVi: "Va chạm dây điện",
            textEn: "Power-line collisions",
            correct: false,
          },
          {
            textVi: "Nhiễm độc thuốc trừ sâu",
            textEn: "Pesticide poisoning",
            correct: false,
          },
          {
            textVi: "Lấy trứng, bắt chim non",
            textEn: "Taking eggs and chicks",
            correct: false,
          },
          {
            textVi: "Bão tuyết mùa đông ở Đồng Tháp",
            textEn: "Winter snowstorms in Đồng Tháp",
            correct: true,
          },
        ],
      },
    ],
    takeaways: [
      {
        id: "wildlife-friendly-products",
        textVi:
          "Chọn mua đồ đan cỏ bàng Phú Mỹ và gạo thân thiện với động vật hoang dã. Đó là cách ủng hộ người dân giữ đồng cỏ cho sếu.",
        textEn:
          "Buy Phú Mỹ lepironia handicrafts and wildlife-friendly rice to support people who keep grassland for cranes.",
      },
      {
        id: "report-trade",
        textVi:
          "Gặp chim hoang dã, trứng hay chim non bị buôn bán, hãy báo đường dây nóng miễn phí 1800-1522.",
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
        textVi: "Ngắm sếu từ xa. Không làm phiền tổ hay đàn sếu đang kiếm ăn.",
        textEn:
          "Watch cranes from a distance and never disturb nests or feeding flocks.",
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
      "Dẫn đàn sếu từ Campuchia về đồng cỏ Phú Mỹ. Chọn điểm dừng, khảo sát mối nguy và tìm hiểu vì sao sếu ngày càng hiếm.",
    descriptionEn:
      "Guide a crane flock from Cambodia to the Phú Mỹ grassland. Pick stopovers, survey threats and learn why cranes are vanishing.",
    config: { ...config },
  };
}
