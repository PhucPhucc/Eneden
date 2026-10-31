import { buildCollection } from "@firecms/core";

import { getPartnerAccess } from "@/cms/partner-access";

/** All event art goes in one Cloudinary folder so it can be removed after the event. */
const EVENT_MEDIA = {
  storagePath: () => "eneden/chuyen-xe",
  acceptedFiles: ["image/*"],
  metadata: { contentType: "image/*" },
};

const adminOnly = () =>
  getPartnerAccess().isAdmin
    ? { read: true, create: true, edit: true, delete: true }
    : { read: false, create: false, edit: false, delete: false };

const sprite = (name: string, description: string) => ({
  dataType: "string" as const,
  name,
  description,
  storage: EVENT_MEDIA,
});

const speciesCollection = buildCollection({
  id: "species",
  path: "species",
  name: "Loài trên xe",
  singularName: "Loài",
  description:
    "Document ID = slug của loài trong animals. Tên, ảnh chính, tỉnh (regionSlugs) và thức ăn (dietDetails) vẫn lấy từ animals.",
  customId: true,
  permissions: adminOnly,
  properties: {
    enabled: {
      dataType: "boolean",
      name: "Cho bốc vé",
      description: "Chỉ bật khi đủ dữ liệu cho cả bốn chặng.",
      validation: { required: true },
    },
    version: {
      dataType: "number",
      name: "Phiên bản",
      validation: { required: true, integer: true, min: 1 },
    },
    greetingVi: {
      dataType: "string",
      name: "Lời chào (VI)",
      description:
        "Tin nhắn đầu tiên của con vật trong khung chat, xưng 'tôi'.",
      multiline: true,
      validation: { required: true, max: 200 },
    },
    greetingEn: {
      dataType: "string",
      name: "Lời chào (EN)",
      multiline: true,
      validation: { required: true, max: 200 },
    },
    chat: {
      dataType: "array",
      name: "Câu hỏi trò chuyện (chặng 1)",
      description:
        "3–8 câu. Người chơi hỏi hết mới ra trạm. Câu trả lời xưng 'tôi', chỉ dùng thông tin có nguồn của loài (dietDetails, habitatDetails, mekongDistribution, threatCards, protection) và phải nêu được tỉnh để chơi chặng 2.",
      validation: { required: true, min: 3, max: 8 },
      of: {
        dataType: "map",
        properties: {
          id: {
            dataType: "string",
            name: "ID (slug)",
            validation: {
              required: true,
              matches: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
            },
          },
          questionVi: {
            dataType: "string",
            name: "Câu hỏi (VI)",
            validation: { required: true, max: 80 },
          },
          questionEn: {
            dataType: "string",
            name: "Câu hỏi (EN)",
            validation: { required: true, max: 80 },
          },
          answerVi: {
            dataType: "string",
            name: "Trả lời (VI)",
            multiline: true,
            validation: { required: true, max: 320 },
          },
          answerEn: {
            dataType: "string",
            name: "Trả lời (EN)",
            multiline: true,
            validation: { required: true, max: 320 },
          },
        },
      },
    },
    sprites: {
      dataType: "map",
      name: "Hình (ảnh minh hoạ AI)",
      description: "Để trống thì web dùng hình tạm.",
      properties: {
        standing: sprite("Con vật đứng", "PNG nền trong, ở trạm và vé xe"),
        inBus: sprite("Con vật trong xe", "Cửa sổ xe buýt, giấy chứng nhận"),
        busSide: sprite("Xe buýt nhìn ngang", "Trạm xe, chuyển cảnh"),
        busTop: sprite("Xe buýt nhìn từ trên", "Chặng 3"),
        station: sprite("Trạm xe buýt", "Cảnh nền chặng 2"),
        road: sprite("Mặt đường", "Lặp liền mạch theo chiều dọc"),
        garden: sprite("Vườn an toàn", "Cảnh chặng 4"),
        wrongWay: sprite("Đi sai đường", "Cảnh khi chọn sai tuyến"),
        avatar: sprite(
          "Avatar",
          "Ảnh tròn đại diện con vật trong sự kiện (vé, bản đồ, popup, TV). Để trống thì dùng ảnh hiện tại.",
        ),
      },
    },
    items: {
      dataType: "array",
      name: "Vật phẩm chặng 3",
      description:
        "Cần ít nhất một món mỗi loại. Thức ăn đúng phải khớp dietDetails của loài.",
      of: {
        dataType: "map",
        properties: {
          id: {
            dataType: "string",
            name: "ID (slug)",
            validation: {
              required: true,
              matches: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
            },
          },
          nameVi: {
            dataType: "string",
            name: "Tên (VI)",
            validation: { required: true },
          },
          nameEn: {
            dataType: "string",
            name: "Tên (EN)",
            validation: { required: true },
          },
          kind: {
            dataType: "string",
            name: "Loại",
            enumValues: {
              food: "Thức ăn đúng",
              "wrong-food": "Thức ăn sai (trông giống)",
              trash: "Rác",
              obstacle: "Chướng ngại vật",
            },
            validation: { required: true },
          },
          imageUrl: sprite("Hình", "PNG nền trong"),
        },
      },
    },
  },
});

const completionsCollection = buildCollection({
  id: "completions",
  path: "completions",
  name: "Lượt hoàn thành",
  singularName: "Lượt hoàn thành",
  description:
    "Do /api/bus-trip ghi. Admin có thể xoá lượt thử để không lệch thống kê và bảng xếp hạng; số vé đã cấp không lùi lại.",
  permissions: () => ({
    read: getPartnerAccess().isAdmin,
    create: false,
    edit: false,
    delete: getPartnerAccess().isAdmin,
  }),
  properties: {
    ticketNo: { dataType: "number", name: "Số vé", readOnly: true },
    animalSlug: { dataType: "string", name: "Loài", readOnly: true },
    via: {
      dataType: "string",
      name: "Đường vào",
      enumValues: { game: "Chơi trên web", field: "Chuyến đi thực tế" },
      readOnly: true,
    },
    score: { dataType: "number", name: "Điểm chặng 3", readOnly: true },
    pledge: {
      dataType: "map",
      name: "Lời hứa",
      description: "Người chơi web tự viết và ký ở chặng 4.",
      readOnly: true,
      properties: {
        text: { dataType: "string", name: "Lời hứa", readOnly: true },
        name: { dataType: "string", name: "Ký tên", readOnly: true },
      },
    },
    createdAt: { dataType: "date", name: "Thời điểm", readOnly: true },
  },
});

/**
 * "Chuyến xe Eneden": one document per event session. Everything for the
 * event lives below it, so `scripts/bus-trip-event.ts --purge` removes it all.
 */
export const busTripCollection = buildCollection({
  id: "busTrip",
  path: "busTrip",
  name: "Chuyến xe Eneden",
  singularName: "Buổi sự kiện",
  group: "Sự kiện",
  description:
    "Document ID = mã sự kiện trong link QR (?su-kien=). Xem docs/chuyen-xe-eneden.md.",
  customId: true,
  permissions: adminOnly,
  properties: {
    nameVi: {
      dataType: "string",
      name: "Tên (VI)",
      validation: { required: true },
    },
    nameEn: {
      dataType: "string",
      name: "Tên (EN)",
      validation: { required: true },
    },
    opensAt: {
      dataType: "date",
      name: "Mở cửa",
      validation: { required: true },
    },
    closesAt: {
      dataType: "date",
      name: "Đóng cửa",
      description: "Sau thời điểm này trang hiện 'Sự kiện đã kết thúc'.",
      validation: { required: true },
    },
  },
  subcollections: [speciesCollection, completionsCollection],
});
