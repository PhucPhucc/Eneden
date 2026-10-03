export const gamification = {
  feedback: {
    stampUnlocked: "Stamp unlocked",
    achievementUnlocked: "Achievement unlocked",
    continue: "Continue",
    close: "Close",
    viewAchievements: "View achievements",
    viewPassport: "View passport",
    moreQueued: "{count} more notifications",
    share: "Share achievement",
  },
  stamps: {
    discover: {
      title: "Map stamp: {name}",
      description: "You found this species on the map.",
    },
    explore: {
      title: "Reading stamp: {name}",
      description: "You read this species' page to the end.",
    },
    journal: {
      title: "Journal stamp: {name}",
      description: "You completed every entry in this species' journal.",
    },
    game: {
      title: "Game stamp: {name}",
      description: "You won a game about this species.",
    },
    share: {
      title: "Share stamp: {name}",
      description: "You shared this species with the community.",
    },
    park: {
      title: "Park visa: {name}",
      description: "Your passport now carries this park's stamp.",
    },
    region: {
      title: "Province visa: {name}",
      description: "Your passport now carries this province's stamp.",
    },
    personality: {
      title: "Spirit Animal",
      description: "You completed the personality quiz.",
    },
    ecosystem: {
      title: "Wetland Rhythm Keeper",
      description: "You reached an ending of the Tram Chim story.",
    },
    fallbackName: "this species",
  },
  achievements: {
    "first-discovery": {
      title: "First discovery",
      description: "Find your first species on the map.",
    },
    "field-spotter": {
      title: "Field spotter",
      description: "Find 5 species on the map.",
    },
    "deep-observer": {
      title: "Deep observer",
      description: "Read a species page to the end.",
    },
    "wetland-pathfinder": {
      title: "Wetland pathfinder",
      description: "Read 5 species pages to the end.",
    },
    "province-hopper": {
      title: "Province hopper",
      description: "Collect 3 province visas.",
    },
    "park-visitor": {
      title: "Park visitor",
      description: "Visit a partner park's page.",
    },
    "first-journal": {
      title: "First journal",
      description: "Complete a species journal.",
    },
    "field-scholar": {
      title: "Field scholar",
      description: "Complete 3 species journals.",
    },
    "first-game": {
      title: "First game",
      description: "Win a wildlife game.",
    },
    "game-ranger": {
      title: "Game ranger",
      description: "Win 5 different games.",
    },
    "spirit-animal": {
      title: "Spirit animal",
      description: "Complete the personality quiz.",
    },
    "first-signal": {
      title: "First signal boost",
      description: "Share a species with the community.",
    },
    "community-signal": {
      title: "Community signal",
      description: "Share 3 different species.",
    },
    "wetland-rhythm-keeper": {
      title: "Wetland rhythm keeper",
      description: "Reach an ending of the Tram Chim story.",
    },
    "passport-synced": {
      title: "Passport synced",
      description: "Sign in to keep your passport on every device.",
    },
    "complete-species-page": {
      title: "Complete species page",
      description: "Fill every stamp on one species' page.",
    },
    "delta-atlas": {
      title: "Delta atlas",
      description: "Collect a visa for every province on the map.",
    },
    "park-passport": {
      title: "Park passport",
      description: "Collect a visa for every open park.",
    },
    "half-passport": {
      title: "Halfway there",
      description: "Complete 50% of your passport.",
    },
    "master-naturalist": {
      title: "Master naturalist",
      description: "Complete 100% of your passport.",
    },
  },
} as const;
