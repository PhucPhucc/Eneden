"use client";
import type { FieldProps } from "@firecms/core";
import ImageExtension from "@tiptap/extension-image";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useState } from "react";

import { uploadNewsImage } from "@/cms/news-uploads";
import { NewsBody } from "@/components/features/news/NewsBody";
import {
  EMPTY_NEWS_CONTENT,
  isSafeNewsLink,
  parseNewsContent,
} from "@/lib/news-content";
import type { NewsArticle } from "@/types/news";

const labels = {
  bold: "Đậm",
  italic: "Nghiêng",
  heading2: "Tiêu đề 2",
  heading3: "Tiêu đề 3",
  bullet: "Danh sách",
  ordered: "Đánh số",
  quote: "Trích dẫn",
  undo: "Hoàn tác",
  redo: "Làm lại",
  link: "Chèn liên kết",
  unlink: "Bỏ liên kết",
  url: "URL liên kết (https://…)",
  image: "Chèn ảnh",
  alt: "Mô tả ảnh (bắt buộc trước khi chọn ảnh)",
  preview: "Xem trước",
  edit: "Soạn bài",
  uploading: "Đang tải ảnh…",
  failed: "Không thể tải ảnh. Vui lòng thử lại.",
  invalidLink: "Liên kết phải dùng https://, http:// hoặc mailto:.",
  invalidContent: "Nội dung lưu không hợp lệ. Vui lòng kiểm tra trước khi sửa.",
};

export function NewsEditorField({
  value,
  setValue,
  disabled,
  isSubmitting,
  property,
  context,
}: FieldProps<string, unknown, NewsArticle>) {
  const [preview, setPreview] = useState(false);
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const locked = !!(disabled || isSubmitting || uploading);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        horizontalRule: false,
        link: {
          openOnClick: false,
          protocols: ["https", "http", "mailto"],
          isAllowedUri: (value) => isSafeNewsLink(value),
        },
      }),
      ImageExtension.configure({ allowBase64: false }),
    ],
    immediatelyRender: false,
    content: parseNewsContent(value || EMPTY_NEWS_CONTENT) ?? undefined,
    editorProps: {
      attributes: {
        class:
          "min-h-64 p-4 outline-none [&_h2]:text-3xl [&_h3]:text-2xl [&_p]:my-3 [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:pl-4 [&_img]:max-h-96 [&_a]:underline",
        "aria-label": property.name ?? "News content",
      },
    },
    onUpdate: ({ editor }) =>
      setValue(
        editor.isEmpty
          ? ""
          : JSON.stringify({ version: 1, doc: editor.getJSON() }),
      ),
  });
  useEffect(() => {
    editor?.setEditable(!locked);
  }, [editor, locked]);
  useEffect(() => {
    if (!editor) return;
    const doc = parseNewsContent(value || EMPTY_NEWS_CONTENT);
    if (doc && JSON.stringify(editor.getJSON()) !== JSON.stringify(doc))
      editor.commands.setContent(doc, { emitUpdate: false });
  }, [editor, value]);
  const actionClass =
    "rounded border border-current/20 px-3 py-2 text-sm hover:bg-black/5 disabled:opacity-40";
  const actions = editor
    ? [
        {
          label: labels.bold,
          run: () => editor.chain().focus().toggleBold().run(),
        },
        {
          label: labels.italic,
          run: () => editor.chain().focus().toggleItalic().run(),
        },
        {
          label: labels.heading2,
          run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
        },
        {
          label: labels.heading3,
          run: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
        },
        {
          label: labels.bullet,
          run: () => editor.chain().focus().toggleBulletList().run(),
        },
        {
          label: labels.ordered,
          run: () => editor.chain().focus().toggleOrderedList().run(),
        },
        {
          label: labels.quote,
          run: () => editor.chain().focus().toggleBlockquote().run(),
        },
        { label: labels.undo, run: () => editor.chain().focus().undo().run() },
        { label: labels.redo, run: () => editor.chain().focus().redo().run() },
      ]
    : [];
  return (
    <div className="space-y-3 rounded-lg border border-current/20 p-3">
      <div className="flex items-center justify-between gap-3">
        <p>{property.name}</p>
        <button
          type="button"
          className={actionClass}
          onClick={() => setPreview(!preview)}
        >
          {preview ? labels.edit : labels.preview}
        </button>
      </div>
      {value && !parseNewsContent(value) && (
        <p role="alert">{labels.invalidContent}</p>
      )}
      {preview ? (
        <NewsBody content={value || EMPTY_NEWS_CONTENT} />
      ) : (
        <>
          <div
            role="group"
            aria-label={property.name}
            className="flex flex-wrap gap-2"
          >
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                disabled={locked}
                className={actionClass}
                onClick={action.run}
              >
                {action.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              aria-label={labels.url}
              placeholder={labels.url}
              className="min-w-0 flex-1 rounded border border-current/20 p-2"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              disabled={locked}
            />
            <button
              type="button"
              className={actionClass}
              disabled={locked}
              onClick={() => {
                if (!isSafeNewsLink(url)) {
                  setError(labels.invalidLink);
                  return;
                }
                editor
                  ?.chain()
                  .focus()
                  .extendMarkRange("link")
                  .setLink({ href: url })
                  .run();
                setError("");
              }}
            >
              {labels.link}
            </button>
            <button
              type="button"
              className={actionClass}
              disabled={locked}
              onClick={() => editor?.chain().focus().unsetLink().run()}
            >
              {labels.unlink}
            </button>
          </div>
          <input
            aria-label={labels.alt}
            placeholder={labels.alt}
            className="w-full rounded border border-current/20 p-2"
            value={alt}
            disabled={locked}
            onChange={(event) => setAlt(event.target.value)}
          />
          <label className="block text-sm">
            {labels.image}
            <input
              type="file"
              className="mt-2 block w-full"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
              disabled={locked || !alt.trim() || !editor}
              onChange={async (event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file || !editor) return;
                const imageAlt = alt.trim();
                setUploading(true);
                setError("");
                try {
                  const src = await uploadNewsImage(file, context.entityId);
                  if (!editor.isDestroyed)
                    editor
                      .chain()
                      .focus()
                      .setImage({ src, alt: imageAlt })
                      .run();
                  setAlt("");
                } catch (err) {
                  setError(err instanceof Error ? err.message : labels.failed);
                } finally {
                  setUploading(false);
                }
              }}
            />
          </label>
          <EditorContent editor={editor} />
        </>
      )}
      {uploading && <p role="status">{labels.uploading}</p>}
      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
