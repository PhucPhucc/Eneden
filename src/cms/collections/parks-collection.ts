import { buildCollection } from "@firecms/core";

import { getPartnerAccess } from "@/cms/partner-access";

const parkTypes = {
  national_park: "Vườn quốc gia",
  sanctuary: "Khu bảo tồn",
  rescue_center: "Trạm cứu hộ",
  eco_reserve: "Khu dự trữ sinh thái",
};

export const parksCollection = buildCollection({
  id: "parks",
  path: "parks",
  name: "Parks",
  singularName: "Park",
  group: "Partnerships",
  description:
    "Vườn quốc gia / khu bảo tồn đối tác (Giai đoạn 3). Ảnh minh hoạ bản đồ vườn: dùng ảnh isometric/3D tĩnh, không phải bản đồ địa hình thật.",
  customId: true,
  permissions: ({ entity }) => {
    const { isAdmin, partnerParkSlug } = getPartnerAccess();
    if (isAdmin) return { read: true, create: true, edit: true, delete: true };

    const canEdit = !!partnerParkSlug && entity?.id === partnerParkSlug;
    return { read: true, create: false, edit: canEdit, delete: false };
  },
  properties: {
    slug: {
      dataType: "string",
      name: "Slug",
      description: "Dùng cùng giá trị làm Document ID khi tạo mới",
      validation: { required: true },
    },
    nameVi: {
      dataType: "string",
      name: "Name (VI)",
      validation: { required: true },
    },
    nameEn: {
      dataType: "string",
      name: "Name (EN)",
      validation: { required: true },
    },
    type: {
      dataType: "string",
      name: "Loại vườn",
      enumValues: parkTypes,
      validation: { required: true },
    },
    partnerOrgName: {
      dataType: "string",
      name: "Tổ chức đối tác",
      validation: { required: true },
    },
    partnerOrgLogoUrl: {
      dataType: "string",
      name: "Logo đối tác",
      storage: {
        storagePath: (context: { values: Record<string, unknown> }) =>
          `eneden/parks/${(context.values.slug as string) || "new"}`,
        acceptedFiles: ["image/*"],
      },
    },
    regionSlug: {
      dataType: "string",
      name: "Region slug",
      description: "Liên kết ngược về tỉnh trong collection regions",
      validation: { required: true },
    },
    lat: {
      dataType: "number",
      name: "Latitude",
      validation: { required: true },
    },
    lng: {
      dataType: "number",
      name: "Longitude",
      validation: { required: true },
    },
    heroImage: {
      dataType: "string",
      name: "Hero image",
      storage: {
        storagePath: (context: { values: Record<string, unknown> }) =>
          `eneden/parks/${(context.values.slug as string) || "new"}`,
        acceptedFiles: ["image/*"],
      },
      validation: { required: true },
    },
    illustratedMapImage: {
      dataType: "string",
      name: "Bản đồ minh hoạ vườn (isometric)",
      description:
        "Ảnh minh hoạ isometric/3D tĩnh của vườn — dùng làm nền cho hotspot khu vực trên trang /park/[slug]",
      storage: {
        storagePath: (context: { values: Record<string, unknown> }) =>
          `eneden/parks/${(context.values.slug as string) || "new"}/map`,
        acceptedFiles: ["image/*"],
      },
      validation: { required: true },
    },
    descriptionVi: {
      dataType: "string",
      name: "Description (VI)",
      markdown: true,
    },
    descriptionEn: {
      dataType: "string",
      name: "Description (EN)",
      markdown: true,
    },
    zones: {
      dataType: "array",
      name: "Khu vực (zones)",
      of: {
        dataType: "map",
        properties: {
          id: { dataType: "string", name: "Zone ID" },
          nameVi: { dataType: "string", name: "Name (VI)" },
          nameEn: { dataType: "string", name: "Name (EN)" },
          hotspot: {
            dataType: "map",
            name: "Hotspot (% trên ảnh minh hoạ — legacy)",
            properties: {
              xPct: { dataType: "number", name: "X (%)" },
              yPct: { dataType: "number", name: "Y (%)" },
            },
          },
          center: {
            dataType: "map",
            name: "Toạ độ GPS trung tâm zone",
            description:
              "Toạ độ GPS trung tâm khu vực — dùng cho bản đồ tương tác Leaflet",
            properties: {
              lat: { dataType: "number", name: "Latitude" },
              lng: { dataType: "number", name: "Longitude" },
            },
          },
          habitatDescriptionVi: {
            dataType: "string",
            name: "Habitat (VI)",
            markdown: true,
          },
          habitatDescriptionEn: {
            dataType: "string",
            name: "Habitat (EN)",
            markdown: true,
          },
          animalSlugs: {
            dataType: "array",
            name: "Loài trong khu vực",
            of: { dataType: "string" },
          },
        },
      },
    },
    animalSlugs: {
      dataType: "array",
      name: "Tất cả loài trong vườn",
      of: { dataType: "string" },
    },
    visitorInfo: {
      dataType: "map",
      name: "Thông tin tham quan",
      properties: {
        openHours: { dataType: "string", name: "Giờ mở cửa" },
        ticketInfoVi: { dataType: "string", name: "Vé (VI)" },
        ticketInfoEn: { dataType: "string", name: "Vé (EN)" },
        howToVisitVi: { dataType: "string", name: "Hướng dẫn di chuyển (VI)" },
        howToVisitEn: { dataType: "string", name: "Hướng dẫn di chuyển (EN)" },
        estimatedMonthlyVisitors: {
          dataType: "number",
          name: "Ước tính khách/tháng",
          description: "Số liệu tham khảo do đối tác tự khai báo",
        },
      },
    },
    onlineInteraction: {
      dataType: "map",
      name: "Tương tác online",
      properties: {
        virtualTourEnabled: { dataType: "boolean", name: "Có virtual tour" },
        liveChatContext: {
          dataType: "string",
          name: "Ngữ cảnh cho AI Chatbot",
          multiline: true,
        },
      },
    },
    ecoTours: {
      dataType: "array",
      name: "Eco tours",
      of: {
        dataType: "map",
        properties: {
          name: { dataType: "string", name: "Tour name" },
          partner: { dataType: "string", name: "Partner" },
          affiliateUrl: {
            dataType: "string",
            name: "Affiliate URL",
            url: true,
          },
          discountInfo: { dataType: "string", name: "Discount info" },
        },
      },
    },
    status: {
      dataType: "string",
      name: "Trạng thái",
      enumValues: { active: "Đang hoạt động", coming_soon: "Sắp ra mắt" },
      validation: { required: true },
    },
  },
});
