import type { CollectionConfig } from "payload";

import { createSyncHooks } from "../hooks/sync-hooks";
import {
  deleteAnimalFromPrisma,
  normalizeFacts,
  syncAnimalToPrisma,
} from "../sync/animal";
import type { CmsAnimalDoc } from "../sync/types";

const animalSyncHooks = createSyncHooks<CmsAnimalDoc>({
  sync: syncAnimalToPrisma,
  delete: (doc) => deleteAnimalFromPrisma(doc.slug),
});

const RED_LIST_OPTIONS = [
  { label: "EX — Tuyệt chủng", value: "EX" },
  { label: "EW — Tuyệt chủng ngoài tự nhiên", value: "EW" },
  { label: "CR — Cực kỳ nguy cấp", value: "CR" },
  { label: "EN — Nguy cấp", value: "EN" },
  { label: "VU — Dễ bị tổn thương", value: "VU" },
  { label: "NT — Sắp bị đe dọa", value: "NT" },
  { label: "LC — Ít lo ngại", value: "LC" },
];

export const Animals: CollectionConfig = {
  slug: "animals",
  admin: {
    useAsTitle: "nameVi",
    group: "Nội dung",
    defaultColumns: ["nameVi", "scientificName", "redListStatus", "updatedAt"],
    description: "Quản lý dữ liệu các loài động vật bản địa ĐBSCL.",
  },
  labels: {
    singular: "Loài động vật",
    plural: "Các loài động vật",
  },
  access: { read: () => true },
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (!data?.facts) return data;
        return {
          ...data,
          facts: normalizeFacts(data.facts as Parameters<typeof normalizeFacts>[0]),
        };
      },
    ],
    afterChange: [animalSyncHooks.afterChange],
    afterDelete: [animalSyncHooks.afterDelete],
  },
  fields: [
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      admin: {
        description:
          "Duy nhất, dùng chữ thường + gạch ngang. Ví dụ: ca-sau-nuoc-ngot",
      },
    },
    {
      type: "row",
      fields: [
        {
          name: "nameVi",
          type: "text",
          label: "Tên tiếng Việt",
          required: true,
        },
        {
          name: "nameEn",
          type: "text",
          label: "Tên tiếng Anh",
          required: true,
        },
      ],
    },
    {
      name: "scientificName",
      type: "text",
      label: "Tên khoa học",
      required: true,
    },
    {
      name: "redListStatus",
      type: "select",
      label: "Tình trạng IUCN Red List",
      required: true,
      options: RED_LIST_OPTIONS,
    },
    {
      name: "heroImage",
      type: "text",
      label: "Ảnh hero (URL Cloudinary)",
      required: true,
    },
    {
      name: "galleryImages",
      type: "array",
      label: "Gallery ảnh",
      fields: [{ name: "url", type: "text", label: "URL ảnh", required: true }],
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "🇻🇳 Tiếng Việt",
          fields: [
            {
              name: "descriptionVi",
              type: "textarea",
              label: "Mô tả ngắn (VI)",
              required: true,
            },
            {
              name: "storyVi",
              type: "textarea",
              label: "Câu chuyện dài (VI)",
              required: true,
            },
          ],
        },
        {
          label: "🇬🇧 English",
          fields: [
            {
              name: "descriptionEn",
              type: "textarea",
              label: "Short description (EN)",
              required: true,
            },
            {
              name: "storyEn",
              type: "textarea",
              label: "Full story (EN)",
              required: true,
            },
          ],
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "conservationTrend",
          type: "select",
          label: "Xu hướng quần thể",
          options: [
            { label: "Tăng ▲", value: "increasing" },
            { label: "Giảm ▼", value: "decreasing" },
            { label: "Ổn định ─", value: "stable" },
            { label: "Không rõ ?", value: "unknown" },
          ],
        },
        {
          name: "population",
          type: "text",
          label: "Ước tính số lượng",
          admin: { description: "Ví dụ: < 250 cá thể trưởng thành" },
        },
      ],
    },
    {
      name: "threats",
      type: "array",
      label: "Các mối đe dọa",
      fields: [
        { name: "threat", type: "text", label: "Mối đe dọa", required: true },
      ],
    },
    {
      name: "facts",
      type: "array",
      label: "Sự kiện thú vị (Facts)",
      fields: [
        {
          type: "tabs",
          tabs: [
            {
              label: "🇻🇳 Tiếng Việt",
              fields: [
                {
                  name: "titleVi",
                  type: "text",
                  label: "Tiêu đề (VI)",
                  required: true,
                  admin: {
                    description: "Ví dụ: Thời gian nhịn ăn, Môi trường sống",
                  },
                },
                {
                  name: "contentVi",
                  type: "textarea",
                  label: "Nội dung (VI)",
                  required: true,
                },
              ],
            },
            {
              label: "🇬🇧 English",
              fields: [
                {
                  name: "titleEn",
                  type: "text",
                  label: "Title (EN)",
                  required: true,
                },
                {
                  name: "contentEn",
                  type: "textarea",
                  label: "Content (EN)",
                  required: true,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: "miniGame",
      type: "group",
      label: "Cấu hình Mini Game",
      fields: [
        {
          name: "type",
          type: "select",
          label: "Loại game",
          required: true,
          options: [
            { label: "Quiz — Trắc nghiệm", value: "quiz" },
            { label: "Matching — Ghép đôi", value: "matching" },
            { label: "Puzzle — Ghép hình", value: "puzzle" },
            { label: "Sort — Sắp xếp", value: "sort" },
          ],
        },
        {
          name: "config",
          type: "json",
          label: "Config JSON",
          admin: { description: "Xem hướng dẫn trong CONTENT_GUIDE.md" },
        },
      ],
    },
    {
      name: "regions",
      type: "relationship",
      relationTo: "regions",
      hasMany: true,
      label: "Khu vực phân bổ",
      admin: {
        description: "Chọn các khu vực ĐBSCL mà loài này sinh sống.",
      },
    },
  ],
};
