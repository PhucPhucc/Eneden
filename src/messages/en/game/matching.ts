export const matching = {
  meta: {
    title: "Matching Game",
    description:
      "Match each trait to the correct description for this species.",
  },
  instruction:
    "Select a card on the left, then select the matching card on the right",
  leftLabel: "Trait",
  rightLabel: "Description",
  hint: "Now select the matching card on the right →",
  noPairs: "No matching pairs available for this species yet.",
  progress: "{matched}/{total} pairs",
  allMatched: "All matched!",
  mistakesCount:
    "{count, plural, =0 {Perfect — no mistakes!} one {# mistake} other {# mistakes}}",
  stampAdded: '🎖️ "{name}" stamp added to your Passport',
  playAgain: "Play again",
  backToDetail: "Back to species",
  comingSoon: "Matching game coming soon.",
} as const;
