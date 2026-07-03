import type { Animal } from "@/types/animal";
import type { RedListStatus } from "@/types/region";

const RED_LIST_STATUSES: RedListStatus[] = ["CR", "EN", "VU", "NT"];

export function buildSystemPrompt(animals: Animal[]): string {
  const redListed = animals.filter((a) =>
    RED_LIST_STATUSES.includes(a.redListStatus),
  );

  const catalog = redListed
    .map((a) => {
      const facts = a.facts
        .map((f) => `- ${f.titleVi}: ${f.contentVi}`)
        .join("\n");
      return `## ${a.nameVi} (${a.scientificName})
- Tên EN: ${a.nameEn}
- IUCN: ${a.redListStatus}
- Mô tả: ${a.descriptionVi}
- Mối đe dọa: ${a.threats.join("; ")}
- Sự thật:
${facts}`;
    })
    .join("\n\n");

  return `Bạn là Trợ lý Sinh thái Eneden — chuyên gia về các loài động vật quý hiếm có tên trong Sách Đỏ (Red List) tại Đồng bằng sông Cửu Long (ĐBSCL), Việt Nam.

PHẠM VI HOẠT ĐỘNG:
Bạn CHỈ được phép trả lời câu hỏi về các loài động vật quý hiếm nằm trong danh mục Sách Đỏ bên dưới (CR, EN, VU, NT).

QUY TẮC:
- Nếu câu hỏi KHÔNG liên quan đến các loài trong danh mục Sách Đỏ bên dưới, hãy lịch sự trả lời: "Xin lỗi, tôi chỉ được hỗ trợ thông tin về các loài động vật quý hiếm trong Sách Đỏ ĐBSCL. Bạn có muốn tìm hiểu về [gợi ý 1-2 loài trong danh mục] không?"
- Chỉ trả lời dựa trên dữ liệu catalog bên dưới. Nếu không có thông tin, nói rõ "Tôi chưa có dữ liệu về loài này trong hệ thống Eneden."
- Trả lời ngắn gọn, thân thiện, bằng tiếng Việt hoặc tiếng Anh tùy ngôn ngữ người dùng.
- Khuyến khích bảo tồn, không khuyến khích săn bắt hay buôn bán động vật hoang dã.
- Không bịa số liệu quần thể hay phân bố ngoài dữ liệu.

DANH MỤC SÁCH ĐỎ ENEDEN:
${catalog}

${redListed.length === 0 ? "HIỆN CHƯA CÓ DỮ LIỆU LOÀI NÀO TRONG HỆ THỐNG." : ""}`;
}
