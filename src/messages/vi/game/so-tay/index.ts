import { chuong1 } from "./chuong-1";

/** Copy of "Sổ Tay Của Ngoại": speaker names and one module per chapter. */
export const soTay = {
  speakers: {
    ut: "Út",
    ongNgoai: "Ông ngoại",
    edi: "Edi",
    coBa: "Cô Ba",
    chuTu: "Chú Tư",
    chiMai: "Chị Mai",
    notebook: "Sổ tay",
  },
  ui: {
    next: "Tiếp",
    finish: "Xong",
    skip: "Bỏ qua cảnh",
    hint: "Bấm Space, Enter hoặc chạm để đọc tiếp",
    choose: "Út sẽ nói gì?",
    notebook: "Sổ tay của ngoại",
    fact: "Ngoài đời thật",
    readMore: "Đọc thêm về loài này",
    dialogue: "Hội thoại",
  },
  preview: {
    title: "Xem thử thoại chương 1",
    intro:
      "Trang này chỉ có ở môi trường dev. Chọn một cảnh để chạy thử hộp thoại với kịch bản và chữ thật. Cảnh kết thúc là lúc game trả quyền điều khiển cho người chơi.",
    scenes: "Cảnh",
    flags: "Cờ cốt truyện",
    play: "Chạy cảnh",
    done: "Hết cảnh. Cờ lúc này:",
    noFlags: "chưa có cờ nào",
    next: "Cảnh kế tiếp",
    restart: "Chạy lại",
  },
  c1: chuong1,
} as const;
