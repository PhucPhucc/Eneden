export const landing = {
  intro: {
    label: "Preparing the ENEDEN experience…",
    tagline: "The Mekong Delta is waking up",
  },
  hero: {
    eyebrow: "Mekong Delta, Vietnam",
    title: "Don't let the wetland's last call fall silent.",
    subtitle:
      "Sarus cranes, otters, Siamese crocodiles… species once woven into the flood season now survive in tiny numbers. ENEDEN tells their stories so young people can know them, care for them and help keep them.",
    ctaMap: "Explore the map",
    ctaStory: "Begin the story",
    scrollHint: "Scroll to begin",
    modelCaption: "Sarus crane · Antigone antigone",
  },
  vanish: {
    eyebrow: "Chapter 01 · Vanishing",
    quote: "Every species lost is a story that will never be told again.",
    body: "Extinction is quiet. It happens one animal, one flood season at a time, until no one remembers how they sounded.",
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
    title: "Where water meets land, life begins.",
    body: "Melaleuca forests, sedge grasslands, mudflats and mangroves form the last web of habitat for many native species.",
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
        body: "Snares, nets and demand for bushmeat and exotic pets are taking the very last individuals.",
      },
      {
        title: "Habitat loss",
        body: "Wetlands are filled in and melaleuca forests broken apart — places to feed and breed slowly vanish.",
      },
      {
        title: "Climate change and saltwater intrusion",
        body: "Erratic floods and creeping salinity upset rhythms that held steady for thousands of years.",
      },
      {
        title: "Pollution and chemicals",
        body: "Pesticides and waste build up in the food chain, quietly weakening entire populations.",
      },
    ],
  },
  species: {
    eyebrow: "Chapter 04 · Faces worth remembering",
    title: "Our wild relatives.",
    body: "Every species is a link in the chain. Meet them one by one, hear their stories and choose one to stand beside.",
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
    title: "Colour can come back — if we act together.",
    body: "Conservation starts with seeing clearly, choosing responsibly and passing the story on.",
    sponsor: {
      title: "Sponsor a species",
      body: "Pick a species and walk alongside its recovery.",
    },
    passport: {
      title: "Get your Passport",
      body: "Collect badges every time you explore and learn.",
    },
    play: {
      title: "Which species are you?",
      body: "Take the personality quiz and meet your wild match.",
    },
    visitors: "<n>{count}</n> people have visited and shared the message",
  },
} as const;
