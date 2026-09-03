export const map = {
  title: "Mekong Delta Map",
  description:
    "Explore the Mekong Delta provinces and their native biodiversity.",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  resetView: "Reset view",
  panel: {
    loading: "Loading...",
    errorTitle: "Unable to load data",
    errorDescription: "Please try again later.",
    speciesCount:
      "{count, plural, =0 {No species recorded} one {# endangered species} other {# endangered species}}",
    noAnimals: "No species have been recorded in this region yet.",
    ecoToursTitle: "Eco destinations",
    ecoToursDescription:
      "Continue the story in the real world with local partners.",
    ecoToursCta: "View journey",
  },
  parkPanel: {
    loading: "Loading...",
    errorTitle: "Unable to load data",
    errorDescription: "Please try again later.",
    speciesCount:
      "{count, plural, =0 {No species recorded} one {# species under conservation} other {# species under conservation}}",
    viewParkMap: "View park map",
  },
  button: {
    backToHome: "Back to Home",
  },
} as const;
