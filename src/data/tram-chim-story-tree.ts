import type {
  MetricState,
  SimulatorEnding,
  SimulatorNode,
} from "@/types/park-simulator";

export const INITIAL_METRICS: MetricState = {
  waterLevelCm: 25,
  biodiversityScore: 75,
  tuberDensity: 60,
  craneCount: 5,
  communityScore: 80,
  fireRisk: 20,
};

export const STORY_NODES: Record<string, SimulatorNode> = {
  start: {
    id: "start",
    monthLabelVi: "Tháng 11 · Đầu Mùa Khô",
    monthLabelEn: "November · Early Dry Season",
    titleVi: "Điều Tiết Cống Nước Khu A1",
    titleEn: "Regulating Gate A1 Water Discharge",
    storyVi:
      "Vừa kết thúc mùa lũ, mặt nước VQG Tràm Chim đang duy trì ngập sâu (45cm). Đất bãi bùn bị bao phủ, củ năn kim không thể nhú mầm. Bạn là Trưởng Ban Quản Lý — hãy quyết định chiến lược xả cống điều tiết nước cho mùa khô năm nay.",
    storyEn:
      "Flood season has just ended, leaving Tram Chim deep under water (45cm). Mudflats are submerged and Eleocharis tubers cannot sprout. As the Park Director, choose your water management strategy for the upcoming dry season.",
    mood: "balanced",
    choices: [
      {
        id: "choice_1a",
        labelVi: "Xả cống hạ nước xuống 20cm (Chuẩn Sinh Thái)",
        labelEn: "Discharge water down to 20cm (Eco Optimal)",
        descriptionVi:
          "Hạ mực nước nông vừa đủ để phơi bãi bùn ngập nước, kích thích củ năn kim nảy mầm rực rỡ đón đàn Sếu.",
        descriptionEn:
          "Lower water level to expose shallow mudflats, triggering Eleocharis tubers to sprout and attract cranes.",
        impactVi:
          "Đồng cỏ năn nhú mầm xanh rờn! Thức ăn dồi dào thu hút đàn Sếu đáp xuống.",
        impactEn:
          "Grasslands sprout green shoots! Abundant food attracts crane flocks.",
        targetWaterLevelCm: 20,
        deltas: {
          waterLevelCm: 20,
          biodiversityDelta: 20,
          tuberDensityDelta: 30,
          craneDelta: 18,
          communityDelta: 10,
          fireRiskDelta: 5,
        },
        nextNodeId: "node_1a",
      },
      {
        id: "choice_1b",
        labelVi: "Giữ cống đóng ở 45cm (An Toàn Cháy Rừng)",
        labelEn: "Keep gates closed at 45cm (Fire Prevention Safety)",
        descriptionVi:
          "Giữ nước sâu tuyệt đối để ngăn ngừa nguy cơ cháy rừng tràm vào cuối mùa khô.",
        descriptionEn:
          "Maintain deep water to prevent Melaleuca forest fire risks in late dry season.",
        impactVi:
          "Nước quá sâu làm củ năn thối úng dưới đáy. Sếu bay ngang qua nhưng không dừng chân.",
        impactEn:
          "Deep water rots tubers underneath. Cranes fly over without landing.",
        targetWaterLevelCm: 45,
        deltas: {
          waterLevelCm: 45,
          biodiversityDelta: -25,
          tuberDensityDelta: -45,
          craneDelta: -4,
          communityDelta: -5,
          fireRiskDelta: -15,
        },
        nextNodeId: "node_1b",
      },
      {
        id: "choice_1c",
        labelVi: "Rút cạn kiệt xuống 10cm (Kích Thích Mọc Nhanh)",
        labelEn: "Draw down aggressively to 10cm (Rapid Sprouting)",
        descriptionVi:
          "Rút nước cực nông để cỏ năn bùng nổ diện tích, nhưng làm thảm than bùn bị phơi nắng khô khốc.",
        descriptionEn:
          "Rapidly recede water for max grass area, but leaves peat soil layers dry and exposed to heat.",
        impactVi:
          "Cỏ năn phủ xanh ngút ngàn nhưng thảm than bùn dưới đất cực kỳ hanh khô.",
        impactEn:
          "Lush grassland returns, but underground peat soil becomes bone dry.",
        targetWaterLevelCm: 10,
        deltas: {
          waterLevelCm: 10,
          biodiversityDelta: 10,
          tuberDensityDelta: 35,
          craneDelta: 22,
          communityDelta: 5,
          fireRiskDelta: 45,
        },
        nextNodeId: "node_1c",
      },
    ],
  },

  node_1a: {
    id: "node_1a",
    monthLabelVi: "Tháng 1 · Giữa Mùa Khô",
    monthLabelEn: "January · Mid Dry Season",
    titleVi: "Đàn Sếu Về & Áp Lực Du Lịch Đột Biến",
    titleEn: "Crane Flocks Arrive & Tourism Pressure Spikes",
    storyVi:
      "Chiến lược nhịp nước 20cm đem lại quả ngọt: 23 cá thể Sếu Đầu Đỏ đã đáp xuống Tràm Chim! Tin tức lan truyền khiến hàng ngàn du khách và nhiếp ảnh gia đổ về. Việc này đe dọa làm xáo trộn không gian yên tĩnh của Sếu.",
    storyEn:
      "The 20cm water strategy paid off: 23 Sarus Cranes landed at Tram Chim! News spreads, drawing thousands of tourists and photographers. Noise and crowded boats threaten the peaceful habitat.",
    mood: "recovering",
    choices: [
      {
        id: "choice_1a_strict",
        labelVi: "Lập vùng đệm 500m & Giới hạn 50 khách/ngày",
        labelEn: "Establish 500m buffer zone & Cap 50 visitors/day",
        descriptionVi:
          "Bảo vệ nghiêm ngặt không gian sinh hoạt của Sếu. Tổ chức tour sinh thái có hướng dẫn viên đi bộ tĩnh lặng.",
        descriptionEn:
          "Strictly protect crane nesting zones. Offer guided eco-walking tours with quiet protocol.",
        impactVi:
          "Đàn Sếu an tâm trú ngụ hết mùa khô. Thu phí tour sinh thái cao cấp tái đầu tư trang thiết bị kiểm lâm.",
        impactEn:
          "Cranes stay peacefully all season. Premium eco-tour fees fund ranger conservation equipment.",
        targetWaterLevelCm: 18,
        deltas: {
          waterLevelCm: 18,
          biodiversityDelta: 10,
          tuberDensityDelta: 10,
          craneDelta: 5,
          communityDelta: 15,
          fireRiskDelta: -5,
        },
        endingId: "ending_legendary",
      },
      {
        id: "choice_1a_commercial",
        labelVi: "Mở tour xuồng máy chạy thẳng vào bãi Sếu",
        labelEn: "Allow motorized boat tours directly to crane flats",
        descriptionVi:
          "Bán vé tour xuồng máy chở du khách tiếp cận gần Sếu để tăng tối đa doanh thu vé tham quan cho Vườn.",
        descriptionEn:
          "Sell motorboat tickets taking visitors close to cranes to maximize tourism revenue.",
        impactVi:
          "Doanh thu vé tăng kỷ lục nhưng tiếng ồn động cơ khiến đàn Sếu hoảng sợ bay đi nơi khác.",
        impactEn:
          "Ticket revenue skyrockets, but loud motor engines scare crane flocks away.",
        targetWaterLevelCm: 22,
        deltas: {
          waterLevelCm: 22,
          biodiversityDelta: -20,
          tuberDensityDelta: -10,
          craneDelta: -22,
          communityDelta: 20,
          fireRiskDelta: 0,
        },
        endingId: "ending_commercial",
      },
    ],
  },

  node_1b: {
    id: "node_1b",
    monthLabelVi: "Tháng 1 · Báo Động Ngập Úng",
    monthLabelEn: "January · Inundation Alarm",
    titleVi: "Củ Năn Thối Úng — Sếu Không Quay Về",
    titleEn: "Rotten Tubers — Cranes Fly Away",
    storyVi:
      "Giữ nước 45cm quá lâu khiến củ năn kim ngạt thở thối rữa dưới lòng đầm. Đàn Sếu Đầu Đỏ bay ngang qua không tìm thấy thức ăn nên đã rẽ hướng sang Campuchia. Ngân sách bảo tồn bị cắt giảm do không đạt tiêu chí sinh thái.",
    storyEn:
      "Holding water at 45cm choked Eleocharis tubers under deep mud. Migrating crane flocks flew past without landing. Conservation funds are cut due to ecological target failure.",
    mood: "stressed",
    choices: [
      {
        id: "choice_1b_drain",
        labelVi: "Xả nước cấp tốc trong 5 ngày khẩn cấp",
        labelEn: "Emergency 5-day rapid water release",
        descriptionVi:
          "Mở tất cả cống để hạ mực nước xuống 16cm khẩn cấp, cố gắng phơi củ năn muộn phục hồi.",
        descriptionEn:
          "Open all sluice gates to drop water to 16cm, attempting late tuber recovery.",
        impactVi:
          "Nước rút kịp thời giúp một số vùng bãi nổi nhú mầm mới. 6 cá thể Sếu nhỏ quay lại kiếm ăn.",
        impactEn:
          "Timely drainage saved small mud patches. A small flock of 6 cranes returned.",
        targetWaterLevelCm: 16,
        deltas: {
          waterLevelCm: 16,
          biodiversityDelta: 15,
          tuberDensityDelta: 25,
          craneDelta: 6,
          communityDelta: 5,
          fireRiskDelta: 10,
        },
        endingId: "ending_saved_late",
      },
      {
        id: "choice_1b_fish",
        labelVi: "Chuyển hướng nuôi cá lóc thương mại",
        labelEn: "Convert wetland into commercial fish farm",
        descriptionVi:
          "Thả giống cá lóc và bán vé câu cá giải trí cho du khách để bù đắp thâm hụt ngân sách Vườn.",
        descriptionEn:
          "Stock snakehead fish and sell recreational fishing passes to compensate budget loss.",
        impactVi:
          "Vườn thu được ngân sách bán cá nhưng mất đi bản sắc vùng đất ngập nước hoang dã bảo tồn Sếu.",
        impactEn:
          "Park raises fish revenue but loses wild wetland heritage and crane sanctuary identity.",
        targetWaterLevelCm: 40,
        deltas: {
          waterLevelCm: 40,
          biodiversityDelta: -40,
          tuberDensityDelta: -40,
          craneDelta: -5,
          communityDelta: 10,
          fireRiskDelta: -10,
        },
        endingId: "ending_fish_farm",
      },
    ],
  },

  node_1c: {
    id: "node_1c",
    monthLabelVi: "Tháng 3 · Đỉnh Đột Nắng Nóng",
    monthLabelEn: "March · Peak Heatwave",
    titleVi: "Nắng Nóng 39°C & Nguy Cơ Cháy Ngầm Peat",
    titleEn: "39°C Heatwave & Peat Fire Hazard",
    storyVi:
      "Rút nước kiệt xuống 10cm giúp cỏ năn xanh ngát và 28 con Sếu quy tụ. Tuy nhiên, đợt nắng nóng kỷ lục tháng 3 khiến lớp mùn than bùn dưới lòng đất khô như rơm rạ, nguy cơ cháy nổ bùng phát bất cứ lúc nào.",
    storyEn:
      "Drawing water down to 10cm brought 28 cranes to lush grass. However, a record March heatwave dried peat humus layers like tinder. One spark could trigger catastrophic underground fires.",
    mood: "danger",
    choices: [
      {
        id: "choice_1c_pump",
        labelVi: "Bơm giữ ẩm đầm lầy & Tăng cường tuần tra 24/7",
        labelEn: "Pump moisture into peat & 24/7 ranger patrol",
        descriptionVi:
          "Cho máy bơm vận hành điều tiết giữ ẩm chân đất than bùn và lập chốt kiểm soát lửa.",
        descriptionEn:
          "Run water pumps to moisten peat soil base and setup 24/7 fire watch posts.",
        impactVi:
          "Khống chế thành công nguy cơ cháy! Đàn Sếu tiếp tục an toàn sinh sống cho đến mùa mưa.",
        impactEn:
          "Successfully warded off fire threats! Crane flocks remain safe until rainy season.",
        targetWaterLevelCm: 15,
        deltas: {
          waterLevelCm: 15,
          biodiversityDelta: 10,
          tuberDensityDelta: 5,
          craneDelta: 4,
          communityDelta: 10,
          fireRiskDelta: -35,
        },
        endingId: "ending_resilient",
      },
      {
        id: "choice_1c_neglect",
        labelVi: "Chủ quan không bơm nước vì tiếc kinh phí",
        labelEn: "Neglect moisture pumping to save fuel costs",
        descriptionVi:
          "Tắt máy bơm để tiết kiệm chi phí nhiên liệu, trông chờ vào trận mưa đầu mùa.",
        descriptionEn:
          "Turn off moisture pumps to save fuel money, relying on early seasonal rain.",
        impactVi:
          "Một tàn thuốc sơ suất bùng phát cháy ngầm 15ha đất than bùn. Sếu bay bỏ chạy trong khói đen.",
        impactEn:
          "A careless spark ignited a 15-hectare peat fire. Cranes flee through thick black smoke.",
        targetWaterLevelCm: 5,
        deltas: {
          waterLevelCm: 5,
          biodiversityDelta: -60,
          tuberDensityDelta: -50,
          craneDelta: -28,
          communityDelta: -30,
          fireRiskDelta: 50,
        },
        endingId: "ending_peat_fire",
      },
    ],
  },
};

export const STORY_ENDINGS: Record<string, SimulatorEnding> = {
  ending_legendary: {
    id: "ending_legendary",
    titleVi: "Trưởng Ban Quản Lý Huyền Thoại",
    titleEn: "Legendary Conservation Director",
    badgeVi: "🏆 Bảo Tồn Xuất Sắc",
    badgeEn: "🏆 Outstanding Conservationist",
    summaryVi:
      "Bạn đã xuất sắc cân bằng nhịp nước sinh thái (18-20cm), duy trì 28 cá thể Sếu Đầu Đỏ an toàn lưu trú và phát triển mô hình du lịch sinh thái bền vững có sự tham gia của cộng đồng local.",
    summaryEn:
      "You flawlessly balanced ecological water levels (18-20cm), hosted 28 Sarus Cranes safely, and built a sustainable eco-tourism model with local community support.",
    quoteVi:
      '"Mặt nước nông phơi củ năn tươi — Tràm Chim lại vang tiếng Sếu gọi bầy."',
    quoteEn:
      '"Shallow waters nourish fresh tubers — Tram Chim sings again with crane calls."',
    mood: "balanced",
    bgGradient: "from-emerald-950 via-teal-900 to-cyan-950",
  },

  ending_commercial: {
    id: "ending_commercial",
    titleVi: "Thương Mại Hóa Quá Mức",
    titleEn: "Over-Commercialized Director",
    badgeVi: "⚠️ Đổi Sinh Thái Lấy Doanh Thu",
    badgeEn: "⚠️ Revenue Over Ecology",
    summaryVi:
      "Doanh thu du lịch xuồng máy đạt mốc kỷ lục, nhưng tiếng ồn và sự xâm lấn không gian sống đã khiến toàn bộ đàn Sếu bỏ đi. Tràm Chim mất đi trái tim sinh thái cốt lõi.",
    summaryEn:
      "Motorboat tour sales hit record highs, but noise pollution and habitat intrusion drove all Sarus Cranes away. Tram Chim lost its ecological soul.",
    quoteVi:
      '"Tiền vé đong đầy ngân sách, nhưng bầu trời Tràm Chim nay vắng bóng Sếu xa."',
    quoteEn:
      '"Ticket coffers filled up, yet Tram Chim\'s skies fell silent without cranes."',
    mood: "stressed",
    bgGradient: "from-amber-950 via-orange-950 to-stone-950",
  },

  ending_saved_late: {
    id: "ending_saved_late",
    titleVi: "Nhà Sinh Thái Kiên Cường",
    titleEn: "Resilient Adapting Ranger",
    badgeVi: "🌱 Nhạy Bán Sửa Sai",
    badgeEn: "🌱 Quick Course Correction",
    summaryVi:
      "Dù quyết định ban đầu khiến củ năn thối úng, bạn đã nhạy bén xả nước kịp thời vào tháng 1 để cứu vãn bãi năn muộn, chào đón 6 cá thể Sếu nhỏ quay lại.",
    summaryEn:
      "Despite initial deep flooding issues, your decisive emergency drainage saved late-season tubers and welcomed 6 cranes back.",
    quoteVi:
      '"Biết lắng nghe nhịp thở của nước — sửa sai đúng lúc cứu vãn mầm xanh."',
    quoteEn:
      '"Listening to the rhythm of water — timely course correction saves the green shoots."',
    mood: "recovering",
    bgGradient: "from-teal-950 via-emerald-950 to-slate-950",
  },

  ending_fish_farm: {
    id: "ending_fish_farm",
    titleVi: "Biến Thành Hồ Cá Thương Mại",
    titleEn: "Commercial Fish Pond Conversion",
    badgeVi: "❌ Mất Bản Sắc Bảo Tồn",
    badgeEn: "❌ Lost Sanctuary Identity",
    summaryVi:
      "Việc thả nuôi cá lóc thương mại biến Tràm Chim thành khu câu cá giải trí. Đàn Sếu vĩnh viễn không còn chốn dừng chân.",
    summaryEn:
      "Converting the wetland into a commercial fish pond turned Tram Chim into a fish farm. Cranes lost their sanctuary forever.",
    quoteVi: '"Cá lóc đầy đầm, nhưng Sếu Đầu Đỏ mãi mãi rẽ hướng xa bay."',
    quoteEn: '"Lakes full of fish, but Sarus Cranes fly away forever."',
    mood: "stressed",
    bgGradient: "from-indigo-950 via-slate-950 to-rose-950",
  },

  ending_resilient: {
    id: "ending_resilient",
    titleVi: "Người Gác Rừng Quả Cảm",
    titleEn: "Valiant Wetland Guardian",
    badgeVi: "🔥 Vượt Qua Hạn Hán",
    badgeEn: "🔥 Drought Conqueror",
    summaryVi:
      "Bạn đã chủ động bơm giữ ẩm than bùn và tuần tra 24/7 vượt qua trận hạn hán 39°C khốc liệt, bảo vệ tuyệt đối an toàn cho 28 cá thể Sếu.",
    summaryEn:
      "By aggressively pumping moisture into peat soils and running 24/7 fire patrols, you conquered the 39°C drought and kept 28 cranes safe.",
    quoteVi:
      '"Giữ ẩm mùn đất than bùn — bảo vệ mái nhà xanh cho ngàn sinh vật."',
    quoteEn:
      '"Moistening the peat soil — safeguarding the green haven for thousands of species."',
    mood: "recovering",
    bgGradient: "from-emerald-950 via-lime-950 to-teal-950",
  },

  ending_peat_fire: {
    id: "ending_peat_fire",
    titleVi: "Thảm Họa Cháy Ngầm Than Bùn",
    titleEn: "Underground Peat Fire Disaster",
    badgeVi: "💥 Cảnh Báo Môi Trường",
    badgeEn: "💥 Environmental Catastrophe",
    summaryVi:
      "Sơ suất không bơm giữ ẩm khiến thảm than bùn bị thiêu rụi 15ha trong đám cháy ngầm. Sếu tháo chạy trong khói mù tạt.",
    summaryEn:
      "Neglecting moisture pumping caused a 15-hectare underground peat fire. Cranes fled through suffocating black smoke.",
    quoteVi:
      '"Một phút sơ lơ ngọn lửa — tổn thương đất ngập nước mười năm chưa lành."',
    quoteEn:
      '"A moment of fire negligence — leaves wetland wounds unhealed for a decade."',
    mood: "danger",
    bgGradient: "from-red-950 via-rose-950 to-stone-950",
  },
};
