import { chuong1 } from "./chuong-1";

/** Copy of "Sổ Tay Của Ngoại": speaker names and one module per chapter. */
export const soTay = {
  speakers: {
    ut: "Út",
    ongNgoai: "Grandpa",
    edi: "Edi",
    coBa: "Aunt Ba",
    chuTu: "Uncle Tư",
    chiMai: "Mai",
    notebook: "Notebook",
  },
  c1: chuong1,
} as const;
