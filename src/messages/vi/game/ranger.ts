export const ranger = {
  meta: {
    title: "Kiểm Lâm Mê Kông | Eneden",
    description:
      "Trò chơi phiêu lưu 2.5D: làm kiểm lâm ở Tràm Chim, gỡ bẫy, cứu thú hoang dã và chụp ảnh các loài quý hiếm của miền Tây.",
  },
  eyebrow: "Sổ tay ENEDEN · Trò chơi",
  title: "Kiểm Lâm Mê Kông",
  intro:
    "Khoác áo kiểm lâm, đi tuần trong đồng cỏ năng và rừng tràm. Gỡ bẫy, đưa thú bị nạn về trạm và lặng lẽ chụp ảnh những người bạn hoang dã.",
  back: "Về trang chủ",
  hub: {
    zone: "Vườn quốc gia Tràm Chim",
    province: "Đồng Tháp",
    zoneIntro:
      "Đồng cỏ năng, kênh rạch và rừng tràm, nơi sếu đầu đỏ trở về mỗi mùa khô.",
    health: "Sức khoẻ sinh cảnh",
    healthHint:
      "Gỡ bẫy, cứu thú và chụp loài mới để sinh cảnh hồi phục. Loài Sắp nguy cấp xuất hiện từ 30%, Nguy cấp từ 60%, Cực kỳ nguy cấp từ 85%.",
    seen: "Đã chụp {count}/{total} loài",
    rescued: "Đã cứu {count} cá thể",
    expeditions: "{count} chuyến tuần tra",
    start: "Bắt đầu tuần tra",
    noSpecies: "Chưa có dữ liệu loài cho vùng này.",
    howTo: "Cách chơi",
    controls: {
      move: "WASD hoặc phím mũi tên để đi",
      sneak: "Giữ Shift để đi khẽ",
      action: "Giữ Space hoặc E để gỡ bẫy, chụp ảnh",
      touch:
        "Trên điện thoại: cần điều khiển bên trái, nút tay bên phải. Đẩy cần nhẹ để đi khẽ.",
    },
    goals: {
      traps: "Bẫy nằm ẩn trong cỏ năng, lại gần mới thấy.",
      rescue: "Thú mắc bẫy sẽ đi theo bạn. Đưa chúng về trạm cứu hộ.",
      photo: "Đi khẽ lại gần động vật để chụp ảnh. Chạy ầm ĩ là chúng bỏ đi.",
      night: "Ban đêm có những loài chỉ ra ngoài lúc trời tối.",
    },
  },
  hud: {
    traps: "Bẫy đã gỡ {cleared}/{total}",
    following: "Đang dắt",
    end: "Kết thúc chuyến",
    hint: "WASD/mũi tên để đi · Shift đi khẽ · Space để hành động",
    sneak: "Bạn đang chạy. Đi khẽ thì động vật mới không sợ.",
    night: "Trời tối rồi: các loài ăn đêm bắt đầu ra ngoài.",
    prompt: {
      trap: "Giữ để gỡ {trap}",
      photo: "Giữ để chụp {name}",
      station: "Giao thú cho trạm cứu hộ",
    },
    joystick: "Cần điều khiển",
    action: "Hành động",
  },
  traps: {
    snare: "bẫy thòng lọng",
    net: "lưới",
    cage: "lồng nhốt",
    poison: "bao thuốc trừ sâu",
  },
  fact: {
    cleared: "Đã gỡ {trap}",
    threat: "Mối đe doạ thật với {name}: {title}",
    action: "Bạn có thể làm ngoài đời:",
    hotline:
      "Thấy săn bắt, buôn bán động vật hoang dã? Gọi {hotline} (miễn phí).",
    close: "Đóng",
  },
  rescue: {
    title: "{name} đang mắc trong {trap}!",
    ask: "Bạn sẽ làm gì?",
    choices: {
      station: {
        label: "Gỡ cẩn thận và đưa về trạm cứu hộ",
        why: "Con vật mắc bẫy thường bị thương, cần thú y khám trước khi thả.",
      },
      "release-now": {
        label: "Thả ngay tại chỗ cho nhanh",
        why: "Con vật đang bị thương. Thả khi chưa khám có thể khiến nó chết.",
      },
      "keep-pet": {
        label: "Mang về nhà nuôi cho an toàn",
        why: "Nuôi động vật hoang dã tại nhà là trái luật, và chúng sẽ mất khả năng sống ngoài tự nhiên.",
      },
    },
    right: "Chính xác!",
    wrong: "Chưa đúng rồi",
    follows: "{name} sẽ đi theo bạn. Đưa bạn ấy về trạm cứu hộ nhé!",
    teammate: "Bạn đang dắt đủ thú rồi, đồng đội sẽ đưa {name} về trạm.",
    continue: "Tiếp tục",
  },
  care: {
    title: "Chăm sóc {name}",
    ask: "{name} cần ăn gì?",
    diets: {
      carnivore: "Thịt và động vật nhỏ",
      herbivore: "Thực vật",
      omnivore: "Thức ăn tạp",
      piscivore: "Cá",
      insectivore: "Côn trùng",
    },
    right: "Đúng rồi!",
    wrong: "Chưa đúng.",
    fact: "Ngoài tự nhiên: {diet}",
    next: "Con tiếp theo",
    done: "Xong, quay lại tuần tra",
  },
  photo: {
    taken: "Đã chụp {name}",
    new: "Loài mới trong album!",
  },
  summary: {
    title: "Hết ca tuần tra",
    traps: "Bẫy đã gỡ",
    rescued: "Thú được cứu",
    photos: "Loài đã chụp",
    newPhotos: "{count} loài mới",
    choices: "Xử lý đúng {right}/{total} tình huống",
    health: "Sinh cảnh +{gain}%, giờ là {total}%",
    unlocked: "Sinh cảnh đủ khoẻ để loài {status} bắt đầu xuất hiện!",
    again: "Tuần tra tiếp",
  },
} as const;
