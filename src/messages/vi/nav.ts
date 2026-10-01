export const nav = {
  logoAlt: "Logo Eneden",
  links: [
    {
      href: "about-us",
      label: "Về Eneden",
      children: [
        {
          href: "#story",
          label: "Câu chuyện ENEDEN",
        },
        {
          href: "#mvv",
          label: "Sứ mệnh – Tầm nhìn – Giá trị",
        },
        {
          href: "#team",
          label: "Đội ngũ phát triển",
        },
        {
          href: "#contact",
          label: "Liên hệ",
        },
      ],
    },
    {
      href: "map",
      label: "Hệ sinh thái",
    },
    { href: "news", label: "Tin tức" },
    {
      href: "passport",
      label: "Passport",
    },
  ],
  learn: "Tìm hiểu",
  protect: "Hành động",
  openMenu: "Mở menu điều hướng",
  closeMenu: "Đóng menu điều hướng",
} as const;
