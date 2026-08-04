export type HealthStatus =
  "healthy" | "monitoring" | "needs_rescue" | "rescued";

export interface GrowthBreakdown {
  adult: number;
  juvenile: number;
  newborn: number;
}

/** Chỉ áp dụng cho park.type là rescue_center/sanctuary có can thiệp nuôi dưỡng */
export interface FeedingProgram {
  dietVi: string;
  dietEn: string;
  scheduleVi?: string;
  scheduleEn?: string;
  foodSourceVi?: string;
  foodSourceEn?: string;
}

export interface PopulationSnapshot {
  date: string;
  count: number;
}

/**
 * Hồ sơ quản lý vận hành 1 loài tại 1 vườn cụ thể — dữ liệu do đối tác cập nhật
 * định kỳ qua CMS. Tách biệt với `Animal` (nội dung biên tập toàn cầu).
 */
export interface ParkAnimalRecord {
  /** `${parkSlug}_${animalSlug}` */
  id: string;
  parkSlug: string;
  animalSlug: string;
  zoneId?: string;
  populationCount: number;
  /** Lịch sử kiểm kê định kỳ để vẽ xu hướng */
  populationHistory: PopulationSnapshot[];
  growthBreakdown?: GrowthBreakdown;
  healthStatus: HealthStatus;
  healthNotesVi?: string;
  healthNotesEn?: string;
  /** Đe dọa CỤ THỂ tại vườn này — khác `Animal.threats` (toàn loài) */
  localThreats: string[];
  feedingProgram?: FeedingProgram;
  habitatNotesVi?: string;
  habitatNotesEn?: string;
  lastUpdatedBy: string;
  lastUpdatedAt: string;
  /** Toạ độ GPS nhập tay cho marker trên bản đồ tương tác — vị trí quan sát phổ biến */
  markerLat?: number;
  /** Toạ độ GPS nhập tay cho marker trên bản đồ tương tác — vị trí quan sát phổ biến */
  markerLng?: number;
}

/**
 * Sub-collection: parkAnimalRecords/{id}/sightings/{sightingId}
 * Ghi nhận camera bẫy thủ công — nhân viên vườn upload ảnh + xác nhận qua CMS.
 */
export interface SightingLog {
  id: string;
  dateObserved: string;
  zoneId?: string;
  photoUrl: string;
  confirmedBy: string;
  status: "confirmed" | "not_found" | "injured";
  noteVi?: string;
  noteEn?: string;
}

/** Record đã gắn thêm lần ghi nhận gần nhất — dùng để hiển thị trên UI */
export interface ParkAnimalRecordEnriched extends ParkAnimalRecord {
  latestSighting?: SightingLog;
}

/** Record đã gắn thêm tên vườn — dùng ở trang loài (tổng hợp mọi vườn) */
export interface ParkAnimalRecordWithPark extends ParkAnimalRecordEnriched {
  parkNameVi: string;
  parkNameEn: string;
}
