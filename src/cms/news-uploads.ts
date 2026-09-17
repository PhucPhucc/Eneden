import { cloudinaryStorageSource } from "@/cms/cloudinary-storage-source";

let pendingUploads = 0;
export function assertNewsUploadsFinished() {
  if (pendingUploads)
    throw new Error("Ảnh đang được tải lên. Vui lòng đợi trước khi lưu bài.");
}
export async function uploadNewsImage(
  file: File,
  slug: string,
): Promise<string> {
  if (
    ![
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
      "image/gif",
    ].includes(file.type) ||
    file.size > 10 * 1024 * 1024
  ) {
    throw new Error("Chọn ảnh JPG, PNG, WebP, AVIF hoặc GIF, tối đa 10 MB.");
  }
  pendingUploads++;
  try {
    const result = await cloudinaryStorageSource.uploadFile({
      file,
      path: `eneden/news/${slug || "draft"}`,
    });
    const download = await cloudinaryStorageSource.getDownloadURL(result.path);
    if (!download.url) throw new Error("Cloudinary không trả về URL ảnh.");
    return download.url;
  } finally {
    pendingUploads--;
  }
}
