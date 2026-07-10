export const nav = {
  logoAlt: "Eneden logo",
  links: [
    {
      href: "",
      label: "Home",
      children: [
        {
          href: "#hero",
          label: "Introduction",
        },
        {
          href: "#story",
          label: "Story",
        },
        {
          href: "#species-library",
          label: "Species Library",
        },
        {
          href: "#action",
          label: "Take Action",
        },
      ],
    },
    {
      href: "about-us",
      label: "About Eneden",
      children: [
        {
          href: "#what-is",
          label: "What is ENEDEN?",
        },
        {
          href: "#why",
          label: "Why ENEDEN?",
        },
        {
          href: "#mvv",
          label: "Mission – Vision – Values",
        },
        {
          href: "#team",
          label: "Our Team",
        },
        {
          href: "#features",
          label: "Features",
        },
        {
          href: "#contact",
          label: "Contact",
        },
      ],
    },
    {
      href: "map",
      label: "Ecosystem",
    },
    {
      href: "passport",
      label: "Passport",
    },
  ],
  learn: "Learn More",
  protect: "Protect Now",
  openMenu: "Open nav menu",
  closeMenu: "Close nav menu",
} as const;
