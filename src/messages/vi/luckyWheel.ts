export const luckyWheel = {
  meta: {
    title: "Vòng quay may mắn | Eneden",
    description:
      "Quay vòng quay ENEDEN để nhận móc khoá, sticker mascot, sticker ENV, bookmark hoặc keycap.",
  },
  back: "Quay lại",
  enterFullscreen: "Toàn màn hình",
  exitFullscreen: "Thoát toàn màn hình",
  eyebrow: "Sổ tay ENEDEN · Vòng quay may mắn",
  title: "Quay một vòng, mang quà về.",
  intro:
    "Mỗi lượt quay là một món quà nhỏ từ Edi và các bạn hoang dã miền Tây. Lượt nào cũng có quà!",
  wheel: "Vòng quay may mắn, {count} ô quà",
  spin: "Quay!",
  spinning: "Đang quay…",
  spinAgain: "Quay lượt nữa",
  preparing: "Đang chuẩn bị…",
  retry: "Thử lại",
  status: {
    loading: {
      title: "Đang chuẩn bị…",
      body: "Edi đang xếp quà lên kệ, chờ một chút nhé.",
    },
    idle: {
      title: "Sẵn sàng chưa?",
      body: "Bấm nút Quay và chờ kim dừng lại nhé.",
    },
    spinning: {
      title: "Kim đang chạy…",
      body: "Hồi hộp quá! Edi đang nín thở cùng bạn.",
    },
    won: {
      title: "Quà của bạn: {prize}",
      body: "Đưa màn hình này cho bạn ở quầy Eneden để nhận quà nhé.",
    },
    error: {
      title: "Vòng quay bị kẹt rồi",
      body: "Có lỗi khi quay. Bấm Thử lại nhé.",
    },
    unavailable: {
      title: "Vòng quay đang nghỉ",
      body: "Quầy quà chưa sẵn sàng. Bạn quay lại sau ít phút nhé.",
    },
  },
  modal: {
    eyebrow: "Chúc mừng!",
    title: "Bạn trúng {prize}",
    body: "Đưa màn hình này cho bạn ở quầy Eneden để nhận quà nhé.",
    special: "Giải đặc biệt!",
    confirm: "Tuyệt vời!",
  },
  prizes: {
    title: "Các phần quà",
    keychain: "Móc khoá",
    mascotSticker: "Sticker mascot",
    envSticker: "Sticker ENV",
    bookmark: "Bookmark",
    keycap: "Keycap",
  },
  history: {
    open: "Lịch sử quà",
    title: "Lịch sử quà",
    description:
      "{count, plural, =0 {Chưa trao phần quà nào trên máy này.} other {Đã trao # phần quà trên máy này.}}",
    count: "×{count}",
    empty: "Chưa có lượt quay nào. Phần quà đầu tiên đang chờ bạn!",
    close: "Đóng lịch sử quà",
  },
} as const;
