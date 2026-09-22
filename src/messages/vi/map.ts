export const map = {
  title: "Bản đồ Đồng bằng sông Cửu Long",
  description:
    "Khám phá các tỉnh Đồng bằng sông Cửu Long và đa dạng sinh học bản địa.",
  zoomIn: "Phóng to",
  zoomOut: "Thu nhỏ",
  resetView: "Đặt lại khung nhìn",
  discovery: {
    heading: "Khám phá động vật",
    hint: "Chạm vào ? để tìm động vật. Chọn một tỉnh để phóng to.",
    loading: "Đang tìm các dấu vết…",
    loadError: "Chưa tải được các dấu vết.",
    empty: "Chưa có động vật để khám phá trên bản đồ.",
    mystery: "?",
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
