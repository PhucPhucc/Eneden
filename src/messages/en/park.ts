export const park = {
  meta: {
    title: "Partner Park",
    description:
      "Explore Eneden's partner national parks and wildlife reserves across the Mekong Delta.",
  },
  backToMap: "Back to map",
  notFound: "Park not found.",
  type: {
    national_park: "National Park",
    sanctuary: "Sanctuary",
    rescue_center: "Rescue Center",
    eco_reserve: "Eco Reserve",
  },
  zonesTitle: "Zones within the park",
  selectZoneHint:
    "Select a zone on the map to see which species live there and their current management status.",
  visitorInfoTitle: "Visitor Information",
  openHours: "Opening hours",
  estimatedVisitors:
    "~{count} visitors/month (reference figure provided by the partner)",
  ecoToursTitle: "Affiliated Eco-Tours",
  bookTour: "Book tour",
  interactiveMap: {
    title: "Area Map & Wildlife Observation Points",
    subtitle:
      "Tap on the markers to discover amazing species living in Tram Chim National Park.",
    legendTitle: "Tram Chim Eco Map",
    parkBoundary: "Tram Chim National Park Boundary (7,300ha)",
    observationPoint: "Wildlife observation point",
    zoneLabel: "Habitat zone",
    unknownZone: "Unknown zone",
    estimatedPopulation: "Estimated population",
    individuals: "birds",
    viewAnimalDetail: "Explore species details",
  },
  management: {
    population: "Population count",
    adult: "Adult",
    juvenile: "Juvenile",
    threats: "Threats in this area",
    food: "Feeding program",
    habitat: "Habitat",
    lastSighting: "Latest sighting",
    noSighting: "No camera-trap sighting recorded yet.",
    lastUpdated: "Last updated",
    health: {
      healthy: "Healthy",
      monitoring: "Monitoring",
      needs_rescue: "Needs rescue",
      rescued: "Rescued",
    },
    sightingStatus: {
      confirmed: "Confirmed",
      not_found: "Not found",
      injured: "Injured",
    },
  },
} as const;
