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
          href: "#notebook",
          label: "Hành động",
        },
      ],
    },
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
    { href: "shop", label: "Cửa hàng" },
    { href: "kiem-lam", label: "Kiểm lâm" },
    { href: "so-tay", label: "Sổ tay" },
    {
      href: "passport",
      label: "Passport",
    },
  ],
  protect: "Hành động",
  openMenu: "Mở menu điều hướng",
  closeMenu: "Đóng menu điều hướng",
  toggleSections: "Các mục trong {label}",
  mainLabel: "Điều hướng chính",
  musicOn: "Bật nhạc nền",
  musicOff: "Tắt nhạc nền",
} as const;
