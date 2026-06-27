import type { CollectionConfig } from "payload";

import { createSyncHooks } from "../hooks/sync-hooks";
import { deleteRegionFromPrisma, syncRegionToPrisma } from "../sync/region";
import type { CmsRegionDoc } from "../sync/types";

const regionSyncHooks = createSyncHooks<CmsRegionDoc>({
  sync: syncRegionToPrisma,
  delete: (doc) => deleteRegionFromPrisma(doc.slug),
});

export const Regions: CollectionConfig = {
  slug: "regions",
  admin: {
    useAsTitle: "nameVi",
    group: "Nội dung",
    defaultColumns: ["nameVi", "province", "updatedAt"],
    description: "Quản lý 13 khu vực ĐBSCL.",
  },
  labels: { singular: "Khu vực", plural: "Các khu vực" },
  access: { read: () => true },
  hooks: {
    afterChange: [regionSyncHooks.afterChange],
    afterDelete: [regionSyncHooks.afterDelete],
  },
  fields: [
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      admin: { description: "Ví dụ: dong-thap, an-giang, ca-mau" },
    },
    {
      type: "row",
      fields: [
        {
          name: "nameVi",
          type: "text",
          label: "Tên khu vực (VI)",
          required: true,
        },
        {
          name: "nameEn",
          type: "text",
          label: "Region name (EN)",
          required: true,
        },
      ],
    },
    {
      name: "province",
      type: "text",
      label: "Tỉnh / Province",
      required: true,
    },
    {
      type: "row",
      fields: [
        {
          name: "lat",
          type: "number",
          label: "Vĩ độ (Latitude)",
          required: true,
        },
        {
          name: "lng",
          type: "number",
          label: "Kinh độ (Longitude)",
          required: true,
        },
      ],
    },
    {
      name: "heroImage",
      type: "text",
      label: "Ảnh hero (URL Cloudinary)",
      required: true,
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
              admin: { description: "Khoảng 50 từ mô tả đặc trưng khu vực." },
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
          ],
        },
      ],
    },
  ],
};
