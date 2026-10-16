import { buildCollection } from "@firecms/core";

import { NewsEditorField } from "@/cms/fields/NewsEditorField";
import { NewsImageField } from "@/cms/fields/NewsImageField";
import { assertNewsUploadsFinished } from "@/cms/news-uploads";
import { getPartnerAccess } from "@/cms/partner-access";
import { isSlug } from "@/lib/guards";
import {
  hasNewsContent,
  isNewsIssue,
  parseNewsContent,
  RESERVED_NEWS_SLUGS,
  validateNewsPublication,
} from "@/lib/news-content";
import type { NewsArticle, NewsKind } from "@/types/news";

export const newsCollection = buildCollection<NewsArticle>({
  id: "news",
  path: "news",
  name: "Tin tức / News",
  singularName: "Bài viết",
  group: "Content",
  description:
    "Mỗi bài là một document. ID dạng tin-tuc-eneden, không dấu, không khoảng trắng. Chọn Loại bài = Bản tin tuần cho bản tin Nhịp sống hoang dã và điền số kỳ. Lưu nháp để tiếp tục biên tập; chọn Published để đăng bài.",
  customId: true,
  inlineEditing: false,
  permissions: () => {
    const { isAdmin, isMedia } = getPartnerAccess();
    const allowed = isAdmin || isMedia;
    return { read: allowed, create: allowed, edit: allowed, delete: allowed };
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
      assertNewsUploadsFinished();
      if (!entityId || entityId.length > 120 || !isSlug(entityId))
        throw new Error(
          "Document ID phải là slug không dấu, chữ thường, số và dấu gạch ngang (tối đa 120 ký tự).",
        );
      if (RESERVED_NEWS_SLUGS.includes(entityId))
        throw new Error(`Slug "${entityId}" đã dành cho trang hệ thống.`);
      if (status !== "existing") {
        const existing = await context.dataSource.fetchEntity({
          path: "news",
          entityId,
          collection,
        });
        if (existing)
          throw new Error("Slug đã tồn tại. Hãy chọn Document ID khác.");
      }
      for (const content of [values.contentVi, values.contentEn]) {
        if (content && !parseNewsContent(content))
          throw new Error(
            "Nội dung không hợp lệ hoặc quá dài (tối đa 200 KB JSON mỗi ngôn ngữ).",
          );
      }
      const kind: NewsKind = values.kind === "bulletin" ? "bulletin" : "news";
      const normalized = {
        ...values,
        kind,
        issue:
          kind === "bulletin" && isNewsIssue(values.issue)
            ? values.issue
            : null,
        contentEn: hasNewsContent(values.contentEn) ? values.contentEn : "",
      };
      validateNewsPublication(normalized);
      const now = new Date();
      const previous = status === "existing" ? previousValues : undefined;
      return {
        ...normalized,
        slug: entityId,
        createdAt: previous?.createdAt ?? now,
        updatedAt: now,
        publishedAt:
          previous?.publishedAt ?? (values.status === "published" ? now : null),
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
        draft: "Draft — Bản nháp / Gỡ bài",
        published: "Published — Xuất bản",
      },
      defaultValue: "draft",
      validation: { required: true },
    },
    kind: {
      dataType: "string",
      name: "Loại bài",
      enumValues: {
        news: "Tin tức",
        bulletin: "Bản tin tuần — Nhịp sống hoang dã",
      },
      defaultValue: "news",
      validation: { required: true },
    },
    issue: ({ values }) => ({
      dataType: "number",
      name: "Số kỳ bản tin",
      description:
        "Số thứ tự kỳ bản tin (1, 2, 3…). Chỉ dùng cho Bản tin tuần.",
      validation: { integer: true, min: 1 },
      disabled:
        values.kind === "bulletin"
          ? false
          : { hidden: true, clearOnDisabled: true },
    }),
    titleVi: {
      dataType: "string",
      name: "Tiêu đề (VI)",
      validation: { max: 200 },
    },
    excerptVi: {
      dataType: "string",
      name: "Mô tả ngắn (VI)",
      multiline: true,
      validation: { max: 600 },
    },
    coverImage: { dataType: "string", name: "Ảnh bìa", Field: NewsImageField },
    coverAltVi: {
      dataType: "string",
      name: "Mô tả ảnh bìa (VI)",
      validation: { max: 300 },
    },
    author: {
      dataType: "string",
      name: "Tên tác giả",
      validation: { max: 120 },
    },
    contentVi: {
      dataType: "string",
      name: "Nội dung (VI)",
      Field: NewsEditorField,
    },
    titleEn: {
      dataType: "string",
      name: "Tiêu đề (EN — tùy chọn)",
      validation: { max: 200 },
    },
    excerptEn: {
      dataType: "string",
      name: "Mô tả ngắn (EN)",
      multiline: true,
      validation: { max: 600 },
    },
    coverAltEn: {
      dataType: "string",
      name: "Mô tả ảnh bìa (EN)",
      validation: { max: 300 },
    },
    contentEn: {
      dataType: "string",
      name: "Nội dung (EN)",
      Field: NewsEditorField,
    },
    createdAt: { dataType: "date", name: "Ngày tạo", readOnly: true },
    updatedAt: { dataType: "date", name: "Cập nhật", readOnly: true },
    publishedAt: { dataType: "date", name: "Xuất bản lần đầu", readOnly: true },
  },
});
