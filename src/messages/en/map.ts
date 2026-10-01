export const map = {
  title: "Mekong Delta Map",
  description:
    "Explore the Mekong Delta provinces and their native biodiversity.",
  eyebrow: "Discovery map",
  heading: "Mekong Delta",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  resetView: "Reset view",
  discovery: {
    heading: "Discover wildlife",
    hint: "Tap ? to find an animal. Select a province to zoom in.",
    loading: "Looking for wildlife clues…",
    loadError: "Unable to load wildlife clues.",
    empty: "No animals to discover on this map yet.",
    mystery: "?",
    progress: "{found}/{total} species found",
    mysteryPin: "Mystery clue · {region}",
    unlockedPin: "{name} in {region} — discovered",
    found: "You found {name}!",
    rediscover: "You discovered {name}",
    question: "Would you like to explore more about {name}?",
    gameSoon: "Play game — Coming soon",
    playGame: "Play game",
    basicInfo: "Basic information",
    later: "Later",
    provinceInfo: "Province information: {region}",
    storageWarning:
      "Your browser could not save progress. These discoveries are only kept for this session.",
  },
  islands: {
    sea: "East Sea",
    hoangSaAdmin: "Da Nang City · Vietnam",
    truongSaAdmin: "Khanh Hoa Province · Vietnam",
  },
  legend: {
    title: "Legend",
    delta: "Delta province — tap to explore",
    province: "Other provinces",
    park: "Partner national park",
    mysteryMark: "?",
    mystery: "Mystery clue",
    found: "Species found",
  },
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
