import type { EcoTour } from "@/types/region";

export type ParkType =
  "national_park" | "sanctuary" | "rescue_center" | "eco_reserve";

export interface ParkZone {
  id: string;
  nameVi: string;
  nameEn: string;
  /** Toạ độ GPS trung tâm zone — dùng cho bản đồ tương tác Leaflet */
  center?: { lat: number; lng: number };
  habitatDescriptionVi: string;
  habitatDescriptionEn: string;
  animalSlugs: string[];
}

export interface ParkVisitorInfo {
  openHours?: string;
  ticketInfoVi?: string;
  ticketInfoEn?: string;
  howToVisitVi?: string;
  howToVisitEn?: string;
  /** Số liệu tham khảo do đối tác tự khai báo — không phải hệ thống soát vé thật */
  estimatedMonthlyVisitors?: number;
}

export interface Park {
  slug: string;
  nameVi: string;
  nameEn: string;
  type: ParkType;
  partnerOrgName: string;
  /** Liên kết ngược về tỉnh trong Region hiện có */
  regionSlug: string;
  lat: number;
  lng: number;
  heroImage: string;
  descriptionVi: string;
  descriptionEn: string;
  zones: ParkZone[];
  /** Tổng hợp loài có trong vườn — union các zone */
  animalSlugs: string[];
  visitorInfo: ParkVisitorInfo;
  ecoTours: EcoTour[];
  status: "active" | "coming_soon";
}
