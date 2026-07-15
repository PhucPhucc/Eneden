export const passport = {
  meta: {
    title: "Explorer Passport",
    description: "Track your Eneden stamps and conservation achievements.",
  },
  eyebrow: "Eneden Passport",
  title: "Explorer Passport",
  subtitle:
    "Track field stamps, achievements, and sync status from every Eneden interaction.",
  stats: {
    stamps: "Stamps",
    achievements: "Achievements",
    actions: "Tracked actions",
  },
  sync: {
    signedIn: "Passport sync is active",
    signedOut: "Save your Passport",
    prompt: "Sign in with Google to keep progress across devices.",
    unavailable: "Firebase sync is not configured in this environment.",
    unavailableDescription: "Passport still works locally on this device.",
    signIn: "Sign in with Google",
    signOut: "Sign out",
    savedAs: "Signed in as {email}. Local progress is merged with Firestore.",
    accountFallback: "this Google account",
    authError: "Authentication failed",
    status: {
      idle: "Local progress",
      syncing: "Syncing Passport...",
      synced: "Passport synced",
      error: "Sync needs attention",
      localOnly: "Local-only mode",
    },
  },
  stamps: {
    title: "Stamp collection",
    description:
      "Stamps mark the activities you have completed across species pages, quizzes, sharing, and sponsorship.",
    empty:
      "Complete a quiz, share a species, or explore deeply to earn your first stamp.",
  },
  achievements: {
    title: "Achievements",
    description:
      "Milestones combine your stamps and actions into larger conservation progress.",
    unlocked: "Unlocked",
    progressLabel: "{title} progress",
    progressCount: "{current}/{target}",
  },
  categories: {
    learning: "Learning",
    exploration: "Exploration",
    conservation: "Conservation",
    community: "Community",
  },
  rarity: {
    common: "Common",
    rare: "Rare",
    epic: "Epic",
  },
  discountCode: "Your 15% shop discount code:",
  discountEarned:
    "Congratulations! You have received a 15% discount code for the Eneden Shop for earning 5+ stamps.",
  rank: {
    apprentice: "Apprentice Explorer",
    ranger: "Eco Ranger",
    champion: "Forest Ambassador",
  },
  share: "Share",
  sharePassport: "Share Passport",
  shareModal: {
    title: "Share Your Achievements",
    download: "Download Image",
    webShare: "Share on phone",
    copyLink: "Copy link",
    copied: "Link copied successfully!",
    caption:
      "I just earned {count} stamps in ENEDEN's Explorer Passport! Join me in conserving the Mekong Delta nature. 💚",
  },
} as const;
