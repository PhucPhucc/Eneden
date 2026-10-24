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
  c1: chuong1,
} as const;
