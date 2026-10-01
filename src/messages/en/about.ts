export const about = {
  meta: {
    title: "About Us",
    description:
      "Learn about ENEDEN — a digital education platform for conserving Vietnam's native flora and fauna.",
  },
  mascot: {
    alt: "ENEDEN mascot — a little deer wearing a conical hat, holding a magnifying glass and an explorer's map",
  },
  hero: {
    eyebrow: "About ENEDEN",
    titleLead: "Explore to understand.",
    titleAccent: "Understand to conserve.",
    subtitle:
      "Helping young people discover the Mekong Delta through vivid, interactive nature experiences.",
    jumpLabel: "Jump to section",
    jump: {
      story: "Story",
      mvv: "Mission",
      team: "Team",
      contact: "Contact",
    },
  },
  story: {
    eyebrow: "Our story",
    title: "The ENEDEN Story",
    paragraphs: [
      "ENEDEN turns conservation knowledge into maps, stories, and interactive experiences. We begin in the Mekong Delta so everyone can better understand, love, and help protect native wildlife.",
    ],
  },
  mvv: {
    eyebrow: "What guides us",
    title: "From the Mekong Delta",
    mission: {
      title: "Mission",
      body: "Turn conservation knowledge into visual experiences that help young people understand and act for Vietnam's wildlife.",
    },
    vision: {
      title: "Vision",
      body: "An approachable digital learning platform for native species, growing from the Mekong Delta to all of Vietnam.",
    },
    fieldwork: {
      alts: [
        "The ENEDEN team meeting with a Tram Chim National Park representative around a laptop",
        "A Tram Chim National Park representative reviewing bird content on the ENEDEN website",
        "The ENEDEN team presenting the website during their working session at Tram Chim",
        "A Tram Chim National Park representative during the discussion with ENEDEN",
      ],
      caption:
        "Listening in the field — ENEDEN's working session at Tram Chim National Park.",
    },
    values: {
      title: "Core values",
      items: [
        {
          key: "education",
          title: "Education",
          body: "Accurate and accessible.",
        },
        {
          key: "exploration",
          title: "Exploration",
          body: "Learn through experience.",
        },
        {
          key: "conservation",
          title: "Conservation",
          body: "Understand, then act.",
        },
        {
          key: "innovation",
          title: "Innovation",
          body: "Technology tells new stories.",
        },
        {
          key: "connection",
          title: "Connection",
          body: "Together for nature.",
        },
      ],
    },
  },
  team: {
    eyebrow: "The people behind it",
    title: "Development Team",
    intro:
      "A student team connecting technology, creativity, and a shared love for nature.",
    members: [
      {
        name: "Trần Thảo Ngân",
        role: "CEO",
        url: "/member/2.webp",
        bio: "K19 · Multimedia Communication, FPT University Can Tho.",
      },
      {
        name: "Đỗ Đức Hải",
        role: "CTO",
        url: "/member/5.webp",
        bio: "K19 · Software Engineering, FPT University Can Tho.",
      },
      {
        name: "Trương Duy Phúc",
        role: "CPO",
        url: "/member/4.webp",
        bio: "K19 · Software Engineering, FPT University Can Tho.",
      },
      {
        name: "Võ Thụy Quỳnh Anh",
        role: "CCO",
        url: "/member/3.webp",
        bio: "K19 · Multimedia Communication, FPT University Can Tho.",
      },
      {
        name: "Nhan Thế Văn",
        role: "CMO",
        url: "/member/6.webp",
        bio: "K19 · Multimedia Communication, FPT University Can Tho.",
      },
      {
        name: "Nguyễn Hoàng Long",
        role: "CFO",
        url: "/member/1.webp",
        bio: "K19 · Software Engineering, FPT University Can Tho.",
      },
    ],
  },
  contact: {
    eyebrow: "Get in touch",
    channelsTitle: "Contact channels",
    title: "Contact & Connect",
    intro:
      "Have a question, feedback, or a collaboration idea? Start a conversation with ENEDEN.",
    websiteLabel: "Website",
    websiteUrl: "https://eneden.id.vn",
    websiteDisplay: "eneden.id.vn",
    facebookLabel: "Facebook Fanpage",
    facebookUrl: "https://www.facebook.com/EnedenOfficial?locale=vi_VN",
    facebookDisplay: "EnedenOfficial",
    emailLabel: "Email",
    email: "enedenofficial@gmail.com",
    phoneLabel: "Phone",
    phone: "0369849030",
    phoneTel: "+84369849030",
    phoneNote: "Thảo Ngân — Leader",
    addressLabel: "Address",
    address: "600 Nguyen Van Cu Extended Street, An Binh Ward, Can Tho City",
    partnership: {
      title: "Partner with ENEDEN",
      body: "We welcome schools, organizations, businesses, and nature lovers who want to create positive impact together.",
    },
    cta: "Follow Fanpage",
    form: {
      eyebrow: "Send a message",
      title: "Share the details with us",
      intro:
        "Complete the form below and ENEDEN will get back to you as soon as possible.",
      nameLabel: "Full name",
      namePlaceholder: "Your name",
      emailLabel: "Email",
      emailPlaceholder: "you@email.com",
      phoneLabel: "Phone",
      phonePlaceholder: "+84...",
      organizationLabel: "Organization",
      organizationPlaceholder: "School, organization, or company",
      optional: "Optional",
      requiredMark: "*",
      websiteLabel: "Website",
      topicLabel: "What would you like to discuss?",
      topicPlaceholder: "Choose a topic",
      topics: {
        feedback: "Feedback for ENEDEN",
        partnership: "Conservation partnership",
        education: "Education and schools",
        media: "Media",
        other: "Something else",
      },
      messageLabel: "Details",
      messagePlaceholder: "Tell us more about your question or idea...",
      submit: "Send message",
      submitting: "Sending",
      success: "ENEDEN has received your message.",
      rateLimited: "Too many attempts. Please try again later.",
      error: "Could not send. Please try again.",
    },
  },
} as const;
