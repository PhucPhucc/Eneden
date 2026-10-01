export const map = {
  title: "Bản đồ Đồng bằng sông Cửu Long",
  description:
    "Khám phá các tỉnh Đồng bằng sông Cửu Long và đa dạng sinh học bản địa.",
  eyebrow: "Bản đồ khám phá",
  heading: "Đồng bằng sông Cửu Long",
  zoomIn: "Phóng to",
  zoomOut: "Thu nhỏ",
  resetView: "Đặt lại khung nhìn",
  discovery: {
    heading: "Khám phá động vật",
    hint: "Chạm vào dấu ? để tìm động vật, hoặc chọn một tỉnh để phóng to.",
    loading: "Đang tìm các dấu vết…",
    loadError: "Chưa tải được các dấu vết.",
    empty: "Chưa có động vật để khám phá trên bản đồ.",
    mystery: "?",
    progress: "{found}/{total} loài đã tìm thấy",
    mysteryPin: "Dấu vết bí ẩn · {region}",
    unlockedPin: "{name} tại {region} — đã tìm thấy",
    found: "Bạn đã tìm thấy {name}!",
    rediscover: "Bạn đã khám phá {name}",
    question: "Bạn có muốn khám phá về {name} không?",
    gameSoon: "Chơi trò chơi — Sắp ra mắt",
    playGame: "Chơi trò chơi",
    basicInfo: "Thông tin cơ bản",
    later: "Để sau",
    provinceInfo: "Thông tin tỉnh: {region}",
    storageWarning:
      "Trình duyệt chưa lưu được tiến độ. Các khám phá hiện chỉ được giữ trong phiên này.",
  },
  islands: {
    sea: "Biển Đông",
    hoangSaAdmin: "TP. Đà Nẵng · Việt Nam",
    truongSaAdmin: "Tỉnh Khánh Hòa · Việt Nam",
  },
  legend: {
    title: "Chú giải",
    delta: "Tỉnh ĐBSCL — chạm để khám phá",
    province: "Tỉnh, thành khác",
    park: "Vườn quốc gia đối tác",
    mysteryMark: "?",
    mystery: "Dấu vết bí ẩn",
    found: "Loài đã tìm thấy",
  },
  panel: {
    loading: "Đang tải...",
    errorTitle: "Không thể tải dữ liệu",
    errorDescription: "Vui lòng thử lại sau.",
    speciesCount:
      "{count, plural, =0 {Chưa có loài nào} other {# loài quý hiếm}}",
    noAnimals: "Chưa có loài nào được ghi nhận tại khu vực này.",
    ecoToursTitle: "Điểm đến sinh thái",
    ecoToursDescription:
      "Tiếp tục câu chuyện ngoài đời thực cùng các đối tác địa phương.",
    ecoToursCta: "Xem hành trình",
  },
  parkPanel: {
    loading: "Đang tải...",
    errorTitle: "Không thể tải dữ liệu",
    errorDescription: "Vui lòng thử lại sau.",
    speciesCount:
      "{count, plural, =0 {Chưa có loài nào} other {# loài đang được bảo tồn}}",
    viewParkMap: "Xem bản đồ vườn",
  },
  button: {
    backToHome: "Quay lại trang chủ",
  },
} as const;
