export const park = {
  meta: {
    title: "Vườn đối tác",
    description:
      "Khám phá bản đồ vườn quốc gia và khu bảo tồn đối tác của Eneden ở Đồng bằng sông Cửu Long.",
  },
  backToMap: "Quay lại bản đồ",
  notFound: "Không tìm thấy vườn này.",
  type: {
    national_park: "Vườn quốc gia",
    sanctuary: "Khu bảo tồn",
    rescue_center: "Trạm cứu hộ",
    eco_reserve: "Khu dự trữ sinh thái",
  },
  zonesTitle: "Khu vực trong vườn",
  selectZoneHint:
    "Chọn một khu vực trên bản đồ để xem các loài sinh sống tại đó và tình trạng quản lý hiện tại.",
  visitorInfoTitle: "Thông tin tham quan",
  openHours: "Giờ mở cửa",
  estimatedVisitors:
    "~{count} khách/tháng (số liệu tham khảo do đối tác cung cấp)",
  ecoToursTitle: "Tour sinh thái liên kết",
  bookTour: "Đặt tour",
  interactiveMap: {
    title: "Bản đồ khu vực & Điểm quan sát động vật",
    subtitle:
      "Chạm vào các điểm trên bản đồ để khám phá những sinh vật kỳ thú đang sinh sống tại VQG Tràm Chim.",
    legendTitle: "Bản đồ sinh thái Tràm Chim",
    parkBoundary: "Ranh giới Vườn Quốc Gia Tràm Chim (7.300ha)",
    observationPoint: "Điểm quan sát động vật hoang dã",
    zoneLabel: "Khu vực phân bố",
    unknownZone: "Chưa xác định khu vực",
    estimatedPopulation: "Quần thể ước tính",
    individuals: "cá thể",
    viewAnimalDetail: "Khám phá thêm về loài này",
  },
  management: {
    population: "Số lượng cá thể",
    adult: "Trưởng thành",
    juvenile: "Chưa trưởng thành",
    threats: "Đe dọa tại khu vực này",
    food: "Chế độ dinh dưỡng",
    habitat: "Nơi ở",
    lastSighting: "Lần ghi nhận gần nhất",
    noSighting: "Chưa có ghi nhận camera bẫy.",
    lastUpdated: "Cập nhật lần cuối",
    health: {
      healthy: "Khỏe mạnh",
      monitoring: "Đang theo dõi",
      needs_rescue: "Cần cứu hộ",
      rescued: "Đã cứu hộ thành công",
    },
    sightingStatus: {
      confirmed: "Đã xác nhận",
      not_found: "Không tìm thấy",
      injured: "Bị thương",
    },
  },
} as const;
