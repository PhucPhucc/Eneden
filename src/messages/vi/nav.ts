export const nav = {
  logoAlt: "Logo Eneden",
  links: [
    {
      href: "",
      label: "Trang chủ",
      children: [
        {
          href: "#hero",
          label: "Giới thiệu",
        },
        {
          href: "#story",
          label: "Câu chuyện",
        },
        {
          href: "#species-library",
          label: "Thư viện loài",
        },
        {
          href: "#action",
          label: "Hành động",
        },
      ],
    },
    {
      href: "about-us",
      label: "Về Eneden",
      children: [
        {
          href: "#what-is",
          label: "ENEDEN là gì?",
        },
        {
          href: "#why",
          label: "Vì sao ENEDEN ra đời?",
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
          href: "#features",
          label: "Các tính năng",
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
