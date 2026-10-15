import { buildCollection } from "@firecms/core";

import { getPartnerAccess } from "@/cms/partner-access";
import { validateBundleDraft } from "@/lib/bundles";
import { isSlug } from "@/lib/guards";
import type { Bundle } from "@/types/bundle";

type BundleDoc = Bundle & { createdAt?: Date; updatedAt?: Date };

export const bundlesCollection = buildCollection<BundleDoc>({
  id: "bundles",
  path: "bundles",
  name: "Combo / Shop",
  singularName: "Combo",
  group: "Content",
  description:
    "Mua kèm được giá: khi giỏ có đủ mỗi sản phẩm trong combo (cùng con vật nếu bật), tổng tiền tự giảm về giá combo. Document ID là slug, ví dụ combo-moc-khoa.",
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
          path: "bundles",
          entityId,
          collection,
        });
        if (existing)
          throw new Error("Slug đã tồn tại. Hãy chọn Document ID khác.");
      }
      const normalized: Partial<BundleDoc> = {
        ...values,
        productSlugs: (values.productSlugs ?? []).map((slug) => slug.trim()),
        sameVariant: values.sameVariant ?? true,
        sortOrder: values.sortOrder ?? 0,
      };
      validateBundleDraft(normalized);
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
        draft: "Draft — Tắt combo",
        published: "Published — Đang áp dụng",
      },
      defaultValue: "draft",
      validation: { required: true },
    },
    nameVi: {
      dataType: "string",
      name: "Tên combo (VI)",
      validation: { required: true, max: 120 },
    },
    nameEn: {
      dataType: "string",
      name: "Tên combo (EN — tùy chọn)",
      validation: { max: 120 },
    },
    productSlugs: {
      dataType: "array",
      name: "Sản phẩm trong combo",
      description:
        "Document ID của từng sản phẩm (2 đến 5). Mỗi combo gồm 1 món của mỗi sản phẩm.",
      of: { dataType: "string", validation: { max: 120 } },
    },
    sameVariant: {
      dataType: "boolean",
      name: "Phải cùng biến thể (cùng con vật)",
      defaultValue: true,
    },
    price: {
      dataType: "number",
      name: "Giá combo (VND)",
      description: "Thay cho tổng giá lẻ của các món trong combo.",
      validation: { required: true, min: 0, integer: true },
    },
    sortOrder: {
      dataType: "number",
      name: "Thứ tự hiển thị",
      defaultValue: 0,
    },
    createdAt: { dataType: "date", name: "Ngày tạo", readOnly: true },
    updatedAt: { dataType: "date", name: "Cập nhật", readOnly: true },
  },
});
