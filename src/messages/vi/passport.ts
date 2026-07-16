export const passport = {
  meta: {
    title: "Hộ chiếu Nhà thám hiểm",
    description: "Theo dõi tem và thành tựu bảo tồn Eneden.",
  },
  eyebrow: "Eneden Passport",
  title: "Hộ chiếu Nhà thám hiểm",
  subtitle:
    "Theo dõi tem, thành tựu và trạng thái đồng bộ từ mọi tương tác trên Eneden.",
  stats: {
    stamps: "Tem",
    achievements: "Thành tựu",
    actions: "Hoạt động",
  },
  sync: {
    signedIn: "Hộ chiếu đang đồng bộ",
    signedOut: "Lưu Hộ chiếu của bạn",
    prompt: "Đăng nhập Google để giữ tiến trình trên nhiều thiết bị.",
    unavailable: "Môi trường này chưa cấu hình Firebase sync.",
    unavailableDescription: "Hộ chiếu vẫn hoạt động local trên thiết bị này.",
    signIn: "Đăng nhập Google",
    signOut: "Đăng xuất",
    savedAs:
      "Đã đăng nhập bằng {email}. Tiến trình local được gộp với Firestore.",
    accountFallback: "tài khoản Google này",
    authError: "Đăng nhập thất bại",
    status: {
      idle: "Tiến trình local",
      syncing: "Đang đồng bộ Hộ chiếu...",
      synced: "Hộ chiếu đã đồng bộ",
      error: "Cần kiểm tra đồng bộ",
      localOnly: "Chế độ local",
    },
  },
  stamps: {
    title: "Bộ sưu tập tem",
    description:
      "Tem đánh dấu các hoạt động bạn đã hoàn thành ở trang loài, quiz, chia sẻ và sponsorship.",
    empty:
      "Hoàn thành quiz, chia sẻ một loài hoặc khám phá sâu để nhận tem đầu tiên.",
  },
  achievements: {
    title: "Thành tựu",
    description:
      "Các mốc thành tựu gộp tem và hoạt động thành tiến trình bảo tồn lớn hơn.",
    unlocked: "Đã mở",
    progressLabel: "Tiến trình {title}",
    progressCount: "{current}/{target}",
  },
  categories: {
    learning: "Học hỏi",
    exploration: "Khám phá",
    conservation: "Bảo tồn",
    community: "Cộng đồng",
  },
  rarity: {
    common: "Thường",
    rare: "Hiếm",
    epic: "Sử thi",
  },
  discountCode: "Mã giảm giá cửa hàng 15% của bạn:",
  discountEarned:
    "Chúc mừng! Bạn đã nhận được mã giảm giá 15% tại Cửa hàng Eneden khi đạt từ 5 tem.",
  rank: {
    apprentice: "Nhà Khám Phá Tập Sự",
    ranger: "Hộ Vệ Sinh Thái",
    champion: "Đại Sứ Đại Ngàn",
  },
  share: "Chia sẻ",
  sharePassport: "Chia sẻ Sổ tay",
  shareModal: {
    title: "Chia sẻ thành tựu của bạn",
    download: "Tải xuống hình ảnh",
    webShare: "Chia sẻ lên điện thoại",
    copyLink: "Sao chép liên kết",
    copied: "Đã sao chép liên kết thành công!",
    caption:
      "Tôi vừa nhận được {count} tem trong Sổ tay Khám phá của ENEDEN! Hãy cùng tôi bảo tồn thiên nhiên ĐBSCL nhé. 💚",
  },
} as const;
