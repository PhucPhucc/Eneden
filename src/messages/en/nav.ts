export const nav = {
  logoAlt: "Eneden logo",
  links: [
    {
      href: "about-us",
      label: "About Eneden",
      children: [
        {
          href: "#story",
          label: "The ENEDEN Story",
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
          href: "#contact",
          label: "Contact",
        },
      ],
    },
    {
      href: "map",
      label: "Ecosystem",
    },
    { href: "news", label: "News" },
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
