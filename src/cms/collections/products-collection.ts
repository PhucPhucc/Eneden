import { buildCollection } from "@firecms/core";

import { getPartnerAccess } from "@/cms/partner-access";
import { isSlug } from "@/lib/guards";
import { validateProductDraft } from "@/lib/products";
import type { Product } from "@/types/product";

type ProductDoc = Product & { createdAt?: Date; updatedAt?: Date };

const productStoragePath =
  (suffix = "") =>
  (context: { values: Record<string, unknown> }) =>
    `eneden/products/${(context.values.slug as string) || "new"}${suffix}`;

export const productsCollection = buildCollection<ProductDoc>({
  id: "products",
  path: "products",
  name: "Sản phẩm / Shop",
  singularName: "Sản phẩm",
  group: "Content",
  description:
    "Mỗi sản phẩm là một document. ID dạng bo-flashcard, không dấu, không khoảng trắng. Lưu nháp để tiếp tục biên tập; chọn Published để hiện trên /shop. Ảnh tự tải lên Cloudinary. Giá tính bằng VND.",
  customId: true,
  inlineEditing: false,
  permissions: () => {
    const { isAdmin } = getPartnerAccess();
    return { read: isAdmin, create: isAdmin, edit: isAdmin, delete: isAdmin };
  },
  callbacks: {
    onPreSave: async ({
      values,
      previousValues,
      entityId,
      status,
      context,
      collection,
    }) => {
      if (!entityId || entityId.length > 120 || !isSlug(entityId))
        throw new Error(
          "Document ID phải là slug không dấu, chữ thường, số và dấu gạch ngang (tối đa 120 ký tự).",
        );
      if (status !== "existing") {
        const existing = await context.dataSource.fetchEntity({
          path: "products",
          entityId,
          collection,
        });
        if (existing)
          throw new Error("Slug đã tồn tại. Hãy chọn Document ID khác.");
      }
      const normalized: Partial<ProductDoc> = {
        ...values,
        images: values.images ?? [],
        variants: values.variants ?? [],
        inStock: values.inStock ?? true,
        sortOrder: values.sortOrder ?? 0,
      };
      validateProductDraft(normalized);
      const now = new Date();
      const previous = status === "existing" ? previousValues : undefined;
      return {
        ...normalized,
        slug: entityId,
        createdAt: previous?.createdAt ?? now,
        updatedAt: now,
      };
    },
  },
  properties: {
    slug: {
      dataType: "string",
      name: "Slug (tự lấy từ Document ID)",
      readOnly: true,
    },
    status: {
      dataType: "string",
      name: "Trạng thái",
      enumValues: {
        draft: "Draft — Bản nháp / Ẩn",
        published: "Published — Hiện trên cửa hàng",
      },
      defaultValue: "draft",
      validation: { required: true },
    },
    nameVi: {
      dataType: "string",
      name: "Tên (VI)",
      validation: { required: true, max: 120 },
    },
    taglineVi: {
      dataType: "string",
      name: "Mô tả ngắn (VI)",
      multiline: true,
      validation: { max: 300 },
    },
    descriptionVi: {
      dataType: "string",
      name: "Mô tả (VI)",
      description: "Markdown nhẹ: đoạn văn, danh sách, **in đậm**.",
      markdown: true,
      validation: { max: 20000 },
    },
    price: {
      dataType: "number",
      name: "Giá (VND)",
      validation: { required: true, min: 0, integer: true },
    },
    compareAtPrice: {
      dataType: "number",
      name: "Giá gốc (VND, tùy chọn)",
      description:
        "Giá trước khi giảm, hiện gạch ngang kèm nhãn giảm %. Phải lớn hơn giá bán; để trống nếu không giảm.",
      validation: { min: 0, integer: true },
    },
    images: {
      dataType: "array",
      name: "Ảnh sản phẩm",
      description:
        "Ảnh đầu tiên là ảnh đại diện. Kéo thả nhiều ảnh cùng lúc — mỗi ảnh tự upload lên Cloudinary.",
      of: {
        dataType: "string",
        storage: {
          storagePath: productStoragePath(),
          acceptedFiles: ["image/*"],
        },
      },
    },
    inStock: {
      dataType: "boolean",
      name: "Còn hàng",
      defaultValue: true,
    },
    sortOrder: {
      dataType: "number",
      name: "Thứ tự hiển thị",
      description: "Số nhỏ đứng trước.",
      defaultValue: 0,
    },
    variantLabelVi: {
      dataType: "string",
      name: "Nhãn chọn biến thể (VI)",
      description: "Ví dụ: Chọn con vật. Bỏ trống nếu không có biến thể.",
      validation: { max: 80 },
    },
    variants: {
      dataType: "array",
      name: "Biến thể",
      description:
        "Ví dụ từng con vật in trên móc khoá. Mã là slug không dấu, duy nhất trong sản phẩm.",
      of: {
        dataType: "map",
        properties: {
          id: {
            dataType: "string",
            name: "Mã (slug)",
            validation: { required: true, max: 60 },
          },
          nameVi: {
            dataType: "string",
            name: "Tên (VI)",
            validation: { required: true, max: 120 },
          },
          nameEn: {
            dataType: "string",
            name: "Tên (EN)",
            validation: { max: 120 },
          },
          image: {
            dataType: "string",
            name: "Ảnh riêng (tùy chọn)",
            storage: {
              storagePath: productStoragePath("/variants"),
              acceptedFiles: ["image/*"],
            },
          },
          priceDelta: {
            dataType: "number",
            name: "Chênh lệch giá (VND)",
            description: "Cộng vào giá gốc; có thể âm.",
          },
        },
      },
    },
    nameEn: {
      dataType: "string",
      name: "Tên (EN — tùy chọn)",
      validation: { max: 120 },
    },
    taglineEn: {
      dataType: "string",
      name: "Mô tả ngắn (EN)",
      multiline: true,
      validation: { max: 300 },
    },
    descriptionEn: {
      dataType: "string",
      name: "Mô tả (EN)",
      markdown: true,
      validation: { max: 20000 },
    },
    variantLabelEn: {
      dataType: "string",
      name: "Nhãn chọn biến thể (EN)",
      validation: { max: 80 },
    },
    createdAt: { dataType: "date", name: "Ngày tạo", readOnly: true },
    updatedAt: { dataType: "date", name: "Cập nhật", readOnly: true },
  },
});
