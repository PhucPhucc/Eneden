export const matching = {
  meta: {
    title: "Game ghép đôi",
    description: "Ghép đúng đặc điểm với mô tả của loài động vật.",
  },
  instruction: "Chọn thẻ bên trái, rồi chọn thẻ bên phải tương ứng để ghép đôi",
  leftLabel: "Đặc điểm",
  rightLabel: "Giải thích",
  hint: "Bây giờ chọn thẻ bên phải tương ứng →",
  noPairs: "Chưa có dữ liệu ghép đôi cho loài này.",
  progress: "{matched}/{total} cặp",
  allMatched: "Ghép hết rồi!",
  mistakesCount:
    "{count, plural, =0 {Ghép hoàn hảo, không sai lần nào!} one {# lần ghép sai} other {# lần ghép sai}}",
  stampAdded: '🎖️ Tem "{name}" đã được thêm vào Passport',
  playAgain: "Chơi lại",
  backToDetail: "Về trang loài",
  comingSoon: "Game ghép đôi sắp ra mắt.",
} as const;
