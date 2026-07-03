import { buildCollection } from "@firecms/core";

const redListStatus = {
  EX: "Extinct",
  EW: "Extinct in Wild",
  CR: "Critically Endangered",
  EN: "Endangered",
  VU: "Vulnerable",
  NT: "Near Threatened",
  LC: "Least Concern",
};

export const animalsCollection = buildCollection({
  id: "animals",
  path: "animals",
  name: "Animals",
  singularName: "Animal",
  group: "Content",
  description:
    "Wildlife catalog — bilingual animal entries. Media: paste Cloudinary URLs (không upload Firebase Storage).",
  textSearchEnabled: true,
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
    scientificName: {
      dataType: "string",
      name: "Scientific name",
      validation: { required: true },
    },
    redListStatus: {
      dataType: "string",
      name: "IUCN status",
      enumValues: redListStatus,
      validation: { required: true },
    },
    heroImage: {
      dataType: "string",
      name: "Hero image",
      description: "Kéo thả hoặc chọn ảnh — tự động upload lên Cloudinary folder eneden/animals/{slug}",
      storage: {
        // storagePath dưới đây được dùng làm `folder` khi gọis lên Cloudinary
        storagePath: (context: { values: Record<string, unknown> }) =>
          `eneden/animals/${(context.values.slug as string) || "new"}`,
        acceptedFiles: ["image/*"],
        metadata: { contentType: "image/*" },
      },
      validation: { required: true },
    },
    model3dUrl: {
      dataType: "string",
      name: "3D model URL (.glb)",
      description: "Cloudinary raw URL",
      url: true,
    },
    soundscapeUrl: {
      dataType: "string",
      name: "Soundscape audio URL",
      description: "Cloudinary URL",
      url: true,
    },
    galleryImages: {
      dataType: "array",
      name: "Gallery images",
      description: "Kéo thả nhiều ảnh cùng lúc — mỗi ảnh tự upload lên Cloudinary",
      of: {
        dataType: "string",
        storage: {
          storagePath: (context: { values: Record<string, unknown> }) =>
            `eneden/animals/${(context.values.slug as string) || "new"}/gallery`,
          acceptedFiles: ["image/*"],
        },
      },
    },
    descriptionVi: {
      dataType: "string",
      name: "Description (VI)",
      markdown: true,
      validation: { required: true },
    },
    descriptionEn: {
      dataType: "string",
      name: "Description (EN)",
      markdown: true,
      validation: { required: true },
    },
    storyVi: {
      dataType: "string",
      name: "Story (VI)",
      markdown: true,
    },
    storyEn: {
      dataType: "string",
      name: "Story (EN)",
      markdown: true,
    },
    threats: {
      dataType: "array",
      name: "Threats",
      of: { dataType: "string" },
    },
    facts: {
      dataType: "array",
      name: "Facts",
      of: {
        dataType: "map",
        properties: {
          titleVi: { dataType: "string", name: "Title VI" },
          titleEn: { dataType: "string", name: "Title EN" },
          contentVi: { dataType: "string", name: "Content VI", markdown: true },
          contentEn: { dataType: "string", name: "Content EN", markdown: true },
        },
      },
    },
    regionSlugs: {
      dataType: "array",
      name: "Region slugs",
      of: { dataType: "string" },
    },
    greenEnergyScore: {
      dataType: "number",
      name: "Green energy score",
    },
    population: { dataType: "string", name: "Population" },
    conservationTrend: { dataType: "string", name: "Conservation trend" },
    miniGame: {
      dataType: "map",
      name: "Mini game config",
      properties: {
        type: {
          dataType: "string",
          name: "Type",
          enumValues: {
            quiz: "Quiz",
            matching: "Matching",
            puzzle: "Puzzle",
            sort: "Sort",
          },
        },
        config: {
          dataType: "map",
          name: "Config (JSON)",
          keyValue: true,
        },
      },
    },
  },
});
