import { buildCollection } from "@firecms/core";

import type { Product } from "@/types/shop";

export const productsCollection = buildCollection<Product>({
  id: "products",
  path: "products",
  name: "Products",
  singularName: "Product",
  group: "Shop",
  description: "Eco-merch catalog (Phase 2). Images: Cloudinary URLs.",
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
    price: {
      dataType: "number",
      name: "Price (VND)",
      validation: { required: true, min: 0 },
    },
    images: {
      dataType: "array",
      name: "Product images",
      description:
        "Kéo thả nhiều ảnh — tự upload lên Cloudinary folder eneden/products/{slug}",
      of: {
        dataType: "string",
        storage: {
          storagePath: (context: { values: Record<string, unknown> }) =>
            `eneden/products/${(context.values.slug as string) || "new"}`,
          acceptedFiles: ["image/*"],
        },
      },
    },
    inStock: {
      dataType: "boolean",
      name: "In stock",
    },
    category: {
      dataType: "string",
      name: "Category",
      enumValues: {
        tote: "Tote bag",
        keychain: "Keychain",
        shirt: "Shirt",
        other: "Other",
      },
    },
  },
});
