import type { EcoTour } from "@/types/region";

export type ParkType =
  "national_park" | "sanctuary" | "rescue_center" | "eco_reserve";

export interface ParkZoneHotspot {
  /** % toạ độ trên illustratedMapImage, không phải lat/lng thật */
  xPct: number;
  yPct: number;
}

export interface ParkZone {
  id: string;
  nameVi: string;
  nameEn: string;
  hotspot: ParkZoneHotspot;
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

export interface ParkOnlineInteraction {
  virtualTourEnabled: boolean;
  /** Ngữ cảnh bổ sung cho AI Chatbot khi người dùng hỏi về vườn này */
  liveChatContext?: string;
}

export interface Park {
  slug: string;
  nameVi: string;
  nameEn: string;
  type: ParkType;
  partnerOrgName: string;
  partnerOrgLogoUrl?: string;
  /** Liên kết ngược về tỉnh trong Region hiện có */
  regionSlug: string;
  lat: number;
  lng: number;
  heroImage: string;
  /** Ảnh bản đồ minh hoạ isometric/3D tĩnh của vườn */
  illustratedMapImage: string;
  descriptionVi: string;
  descriptionEn: string;
  zones: ParkZone[];
  /** Tổng hợp loài có trong vườn — union các zone */
  animalSlugs: string[];
  visitorInfo: ParkVisitorInfo;
  onlineInteraction: ParkOnlineInteraction;
  ecoTours: EcoTour[];
  status: "active" | "coming_soon";
}
