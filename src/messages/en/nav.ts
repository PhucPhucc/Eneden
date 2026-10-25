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
          href: "#notebook",
          label: "Take Action",
        },
      ],
    },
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
    { href: "shop", label: "Shop" },
    { href: "kiem-lam", label: "Ranger" },
    { href: "so-tay", label: "Notebook" },
    {
      href: "passport",
      label: "Passport",
    },
  ],
  protect: "Protect Now",
  openMenu: "Open nav menu",
  closeMenu: "Close nav menu",
  toggleSections: "Sections in {label}",
  mainLabel: "Main navigation",
  musicOn: "Play background music",
  musicOff: "Mute background music",
} as const;
