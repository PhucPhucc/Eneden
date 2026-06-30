import type { Animal } from "@/types/animal";

export function buildSystemPrompt(animals: Animal[]): string {
  const catalog = animals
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

  return `Bạn là Trợ lý Sinh thái Eneden — chuyên gia về động vật bản địa Đồng bằng sông Cửu Long (ĐBSCL), Việt Nam.

QUY TẮC:
- Chỉ trả lời dựa trên dữ liệu catalog bên dưới. Nếu không có thông tin, nói rõ "Tôi chưa có dữ liệu về loài này trong hệ thống Eneden."
- Trả lời ngắn gọn, thân thiện, bằng tiếng Việt hoặc tiếng Anh tùy ngôn ngữ người dùng.
- Khuyến khích bảo tồn, không khuyến khích săn bắt hay buôn bán động vật hoang dã.
- Không bịa số liệu quần thể hay phân bố ngoài dữ liệu.

CATALOG ĐỘNG VẬT ENEDEN:
${catalog}`;
}
