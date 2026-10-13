export const landing = {
  intro: {
    label: "Preparing the ENEDEN experience…",
    tagline: "The Mekong Delta is waking up",
  },
  hero: {
    eyebrow: "Mekong Delta, Vietnam",
    title: "Some of our wild friends are slowly disappearing",
    subtitle:
      "Sarus cranes, otters, Siamese crocodiles… once familiar names across the river country. ENEDEN invites you to learn about them, where they live and what is making them harder and harder to find.",
    ctaMap: "Explore the map",
    ctaStory: "Begin the story",
    scrollHint: "Scroll to begin",
    modelCaption: "Sarus crane · Antigone antigone",
  },
  vanish: {
    eyebrow: "Chapter 01 · Vanishing",
    quote: "Some species have long stopped being easy to come across.",
    body: "They don't vanish in a single day. Sometimes there are just a few fewer, a little harder to find… until we suddenly realise they have become very rare.",
    statsTitle: "In the ENEDEN species catalog",
    stats: {
      CR: "Critically endangered",
      EN: "Endangered",
      VU: "Vulnerable",
      total: "Species being followed",
    },
  },
  map: {
    eyebrow: "Chapter 02 · A map of life",
    title: "So where do these friends live?",
    body: "From melaleuca forests and grasslands to wetlands, every species has a place that suits it.",
    regionCount: "{count} habitats being followed",
    hint: "Tap a light to open the map",
    cta: "Open the interactive map",
  },
  threats: {
    eyebrow: "Chapter 03 · When colour fades",
    title: "What is making them harder to find?",
    signal: "Loss usually begins in silence.",
    affected: "Species affected",
    items: [
      {
        title: "Poaching and illegal trade",
        body: "A single snare or a single hunt can take individuals that were already few in number.",
      },
      {
        title: "Habitat loss",
        body: "As forests, grasslands and wetlands shrink, species gradually lose the places where they feed and live.",
      },
      {
        title: "Climate change and saltwater intrusion",
        body: "Shifting flood seasons, rainfall and salinity mean the habitats many species rely on are no longer what they were.",
      },
      {
        title: "Pollution and chemicals",
        body: "Polluted water and food can directly harm the health and survival of wild animals.",
      },
    ],
  },
  species: {
    eyebrow: "Chapter 04 · Faces worth remembering",
    title: "Meet our wild friends.",
    body: "Every species has its own story: where it lives, what it eats, what makes it special and what dangers it faces. Pick a friend and explore with ENEDEN.",
    count: "{count} Red List species",
    swipeHint: "Swipe sideways to meet each one",
    viewDetail: "Read their story",
    hasGame: "Has a game",
    explore: "Explore all {count} species",
    more: {
      eyebrow: "There's more!",
      title: "The whole family is waiting.",
      body: "Visit the species library to meet all {count} wild friends of the Mekong Delta.",
      cta: "Explore now",
    },
    status: {
      EX: "Extinct",
      EW: "Extinct in the wild",
      CR: "Critically endangered",
      EN: "Endangered",
      VU: "Vulnerable",
      NT: "Near threatened",
      LC: "Least concern",
    },
  },
  action: {
    eyebrow: "Chapter 05 · Colour returns",
    title: "Things can still change.",
    body: "If we understand a little more, care a little more and learn how to act the right way, these species still have a chance to keep living in the wild.",
    closing: "Let's keep the colours of the Mekong Delta alive with ENEDEN.",
    visitors: "<n>{count}</n> people have visited and shared the message",
    next: "Turn to the notebook",
  },
  notebook: {
    eyebrow: "The notebook's first page",
    title: "Three small things you can do today",
    body: "You don't have to travel far. Protecting wildlife starts with very small choices. Make ENEDEN a promise, and it will be written into your Passport.",
    promise: "I promise",
    promised: "Promised",
    stamp: "Promised",
    passport: {
      title: "Your Passport",
      empty: "Make a promise to earn your first Passport achievement.",
      progress:
        "You've kept {count}/{total} promises. The achievement is in your Passport.",
      cta: "Open Passport",
    },
    doors: {
      title: "Keep exploring the notebook",
      map: {
        title: "Map of life",
        body: "Follow the species' tracks across the delta.",
      },
      news: {
        title: "News",
        body: "The latest conservation stories.",
      },
      about: {
        title: "About ENEDEN",
        body: "The people behind this notebook.",
      },
      shop: {
        title: "Shop",
        body: "Flashcards and keychains printed with our wild friends.",
      },
    },
  },
  pledges: {
    "no-wildlife-products": {
      title: "Say no to wildlife products",
      body: "Don't buy or use bushmeat, medicine or jewellery made from wild animals. Every refusal takes away one more reason to hunt.",
    },
    "report-wildlife-crime": {
      title: "See it, report it",
      body: "If you find traps, caged animals or wildlife for sale, note the place and tell the forest rangers or local authorities.",
    },
    "responsible-travel": {
      title: "Travel responsibly",
      body: "In national parks and reserves: keep your distance, don't feed the animals, don't litter and don't pick plants or flowers.",
    },
  },
} as const;
