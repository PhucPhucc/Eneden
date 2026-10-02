export const landing = {
  intro: {
    label: "Preparing the ENEDEN experience…",
    tagline: "The Mekong Delta is waking up",
  },
  hero: {
    eyebrow: "Mekong Delta, Vietnam",
    title: "Some of our animal friends are slowly disappearing",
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
    title: "They don't disappear in a single day.",
    signal: "Loss usually begins in silence.",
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
    viewDetail: "Read their story",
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
    sponsor: {
      title: "Walk with a species",
      body: "Pick a friend and follow its journey.",
    },
    passport: {
      title: "Get your Passport",
      body: "Keep a record of the places you have explored with ENEDEN.",
    },
    play: {
      title: "Which species are you?",
      body: "Take the personality quiz and meet your wild match.",
    },
    visitors: "<n>{count}</n> people have visited and shared the message",
  },
} as const;
