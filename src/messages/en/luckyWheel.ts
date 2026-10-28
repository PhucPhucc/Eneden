export const luckyWheel = {
  meta: {
    title: "Lucky wheel | Eneden",
    description:
      "Spin the ENEDEN wheel to win a keychain, a mascot sticker, an ENV sticker, a bookmark or a keycap.",
  },
  back: "Back",
  enterFullscreen: "Full screen",
  exitFullscreen: "Exit full screen",
  eyebrow: "ENEDEN journal · Lucky wheel",
  title: "One spin, one gift to take home.",
  intro:
    "Every spin is a small gift from Edi and the wild friends of the Mekong Delta. Nobody leaves empty-handed!",
  wheel: "Lucky wheel, {count} prize slices",
  spin: "Spin!",
  spinning: "Spinning…",
  spinAgain: "Spin again",
  preparing: "Getting ready…",
  retry: "Try again",
  status: {
    loading: {
      title: "Getting ready…",
      body: "Edi is stacking the gifts on the shelf. One moment.",
    },
    idle: {
      title: "Ready?",
      body: "Press Spin and wait for the pointer to stop.",
    },
    spinning: {
      title: "Round and round…",
      body: "So exciting! Edi is holding their breath with you.",
    },
    won: {
      title: "Your gift: {prize}",
      body: "Show this screen at the Eneden booth to collect your gift.",
    },
    error: {
      title: "The wheel got stuck",
      body: "Something went wrong with that spin. Press Try again.",
    },
    unavailable: {
      title: "The wheel is resting",
      body: "The gift booth isn't ready yet. Please come back in a few minutes.",
    },
  },
  modal: {
    eyebrow: "Congratulations!",
    title: "You won a {prize}",
    body: "Show this screen at the Eneden booth to collect your gift.",
    special: "Special prize!",
    confirm: "Awesome!",
  },
  prizes: {
    title: "The gifts",
    keychain: "Keychain",
    mascotSticker: "Mascot sticker",
    envSticker: "ENV sticker",
    bookmark: "Bookmark",
    keycap: "Keycap",
  },
  history: {
    open: "Gift history",
    title: "Gift history",
    description:
      "{count, plural, =0 {No gifts handed out on this device yet.} one {# gift handed out on this device.} other {# gifts handed out on this device.}}",
    count: "×{count}",
    empty: "No spins yet. The first gift is waiting for you!",
    close: "Close gift history",
  },
} as const;
