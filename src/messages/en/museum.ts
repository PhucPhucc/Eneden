export const museum = {
  badge: "Species Library",
  heading: "Native Animals of the Mekong Delta",
  description:
    "Rare in daily life, protected by law, and still found in the wild. Select a species to learn more.",
  comingSoon: "3D MODEL COMING SOON",
  modelTitle: "3D Model",
  facts: {
    factLabel: "Fact {index}",
    show: "Fun facts",
    sheetTitle: "Interesting facts",
    dialogTitle: "Interesting facts",
    counter: "{current} / {total}",
    mascotAlt: "Eneden mascot thinking",
  },
  viewDetails: "View species details",
  redListStatus: {
    EX: "Extinct",
    EW: "Extinct in the Wild",
    CR: "Critically Endangered",
    EN: "Endangered",
    VU: "Vulnerable",
    NT: "Near Threatened",
    LC: "Least Concern",
  },
  loading: "Loading species library...",
  empty: "No animal data available yet.",
} as const;
