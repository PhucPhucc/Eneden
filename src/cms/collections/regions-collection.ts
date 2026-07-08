import { buildCollection } from "@firecms/core";

export const regionsCollection = buildCollection({
  id: "regions",
  path: "regions",
  name: "Regions",
  singularName: "Region",
  group: "Content",
  description:
    "Mekong Delta provinces and eco-tour data. Hero image: Cloudinary URL.",
  customId: true,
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
    province: {
      dataType: "string",
      name: "Province",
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
      description:
        "Kéo thả hoặc chọn ảnh — tự động upload lên Cloudinary folder eneden/regions/{slug}",
      storage: {
        storagePath: (context: { values: Record<string, unknown> }) =>
          `eneden/regions/${(context.values.slug as string) || "new"}`,
        acceptedFiles: ["image/*"],
        metadata: { contentType: "image/*" },
      },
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
    animalSlugs: {
      dataType: "array",
      name: "Animal slugs",
      of: { dataType: "string" },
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
  },
});
