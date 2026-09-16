import type { Animal } from "@/types/animal";
import type { Park } from "@/types/park";
import type { ParkAnimalRecordWithPark } from "@/types/parkAnimalRecord";
import type { Region } from "@/types/region";

// Synthetic fixtures: never imported by application code or deployed as fallback data.
export const animal: Animal = {
  slug: "test-bird",
  nameVi: "Chim kiểm thử",
  nameEn: "Test bird",
  scientificName: "Test species",
  redListStatus: "LC",
  heroImage: "/test-bird.jpg",
  galleryImages: [],
  descriptionVi: "",
  descriptionEn: "",
  storyVi: "",
  storyEn: "",
  threats: [],
  facts: [],
  miniGame: { type: "quiz", config: {} },
  regionSlugs: ["test-region"],
  regions: [],
};

export const region: Omit<Region, "totalAnimals" | "animals"> = {
  slug: "test-region",
  nameVi: "Tỉnh kiểm thử",
  nameEn: "Test region",
  province: "Test",
  lat: 10,
  lng: 105,
  heroImage: "/test-region.jpg",
  descriptionVi: "",
  descriptionEn: "",
  animalSlugs: [animal.slug],
};

export const park: Park = {
  slug: "test-park",
  nameVi: "Vườn kiểm thử",
  nameEn: "Test park",
  type: "national_park",
  partnerOrgName: "Test partner",
  regionSlug: region.slug,
  lat: 10,
  lng: 105,
  heroImage: "/test-park.jpg",
  illustratedMapImage: "",
  descriptionVi: "",
  descriptionEn: "",
  animalSlugs: [animal.slug],
  zones: [
    {
      id: "test-zone",
      nameVi: "Khu thử",
      nameEn: "Test zone",
      hotspot: { xPct: 50, yPct: 50 },
      habitatDescriptionVi: "",
      habitatDescriptionEn: "",
      animalSlugs: [animal.slug],
    },
  ],
  visitorInfo: {},
  onlineInteraction: { virtualTourEnabled: false },
  ecoTours: [],
  status: "active",
};

export const parkRecord: ParkAnimalRecordWithPark = {
  id: "test-park_test-bird",
  parkSlug: park.slug,
  animalSlug: animal.slug,
  zoneId: park.zones[0].id,
  populationCount: 3,
  populationHistory: [],
  healthStatus: "healthy",
  localThreats: [],
  lastUpdatedBy: "Test",
  lastUpdatedAt: "2026-01-01T00:00:00Z",
  markerLat: 10.7,
  markerLng: 105.5,
  parkNameVi: park.nameVi,
  parkNameEn: park.nameEn,
};
