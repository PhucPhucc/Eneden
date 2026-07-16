/**
 * cloudinary-storage-source.ts
 *
 * Custom StorageSource cho FireCMS — thay thế Firebase Storage bằng Cloudinary.
 * Khi content team upload ảnh qua CMS, file sẽ được gửi thẳng lên Cloudinary
 * và URL `res.cloudinary.com/...` được trả về để lưu vào Firestore.
 *
 * Yêu cầu (trong .env.local):
 *   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME     — cloud name trong Cloudinary dashboard
 *   NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET  — Unsigned upload preset (Settings → Upload)
 */

import type {
  DownloadConfig,
  StorageListResult,
  StorageSource,
  UploadFileProps,
  UploadFileResult,
} from "@firecms/core";

const CLOUD_NAME = (process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "").trim();
const UPLOAD_PRESET = (
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? "eneden_unsigned"
).trim();

if (!CLOUD_NAME) {
  console.warn(
    "[CloudinaryStorage] NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME chưa được set. Upload sẽ thất bại.",
  );
}

function cloudinaryConfigHint(): string {
  return `cloud_name="${CLOUD_NAME || "(trống)"}", preset="${UPLOAD_PRESET}"`;
}

/** Cloudinary trả về bucket ảo = cloud_name để thoả mãn interface FireCMS */
const VIRTUAL_BUCKET = CLOUD_NAME;

/**
 * Xác định resource_type của Cloudinary dựa trên MIME type / tên file.
 * - image/* → "image"
 * - video/* hoặc audio/* → "video"
 * - .glb/.gltf hoặc còn lại → "raw"
 */
function resolveResourceType(file: File): "image" | "video" | "raw" {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/") || file.type.startsWith("audio/"))
    return "video";
  if (
    file.name.endsWith(".glb") ||
    file.name.endsWith(".gltf") ||
    file.name.endsWith(".mp3") ||
    file.name.endsWith(".wav")
  )
    return "raw";
  return "image";
}

/**
 * Thực hiện upload file lên Cloudinary.
 * - `folder`: đường dẫn thư mục đích trên Cloudinary (ví dụ: eneden/animals/seu-dau-do)
 * - Trả về `secure_url` của Cloudinary (https://res.cloudinary.com/...)
 */
async function uploadToCloudinary(
  file: File,
  folder: string,
  onProgress?: (progress: number) => void,
): Promise<string> {
  if (!CLOUD_NAME) {
    throw new Error(
      `Cloudinary chưa cấu hình: NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME trống. (${cloudinaryConfigHint()}) — trên Vercel cần redeploy sau khi thêm env.`,
    );
  }

  const resourceType = resolveResourceType(file);
  const uploadUrl = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${resourceType}/upload`;

  // Dùng XMLHttpRequest để theo dõi tiến trình upload (onProgress)
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);
    formData.append("folder", folder);
    // Unsigned upload chỉ cho phép một số param cố định — không dùng
    // use_filename / unique_filename (gây 400). Giữ tên gốc qua filename_override.
    formData.append("filename_override", file.name);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", uploadUrl);

    if (onProgress) {
      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      });
    }

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const data = JSON.parse(xhr.responseText) as { secure_url: string };
        resolve(data.secure_url);
      } else {
        const body = xhr.responseText;
        const disabledCloud =
          xhr.status === 401 && body.includes("cloud_name is disabled");
        const hint = disabledCloud
          ? ` Kiểm tra: (1) Cloud name trên Vercel phải khớp Dashboard → Product environment credentials (repo local dùng qs1ntmt1, KHÔNG phải "eneden" — đó chỉ là folder). (2) Account Cloudinary đã verify email. (3) Sau khi sửa NEXT_PUBLIC_* trên Vercel phải Redeploy.`
          : "";
        reject(
          new Error(
            `Cloudinary upload thất bại (${xhr.status}) [${cloudinaryConfigHint()}]: ${body}${hint}`,
          ),
        );
      }
    });

    xhr.addEventListener("error", () =>
      reject(new Error("Cloudinary upload: Network error")),
    );

    xhr.send(formData);
  });
}

/**
 * Hook trả về một object StorageSource tương thích với FireCMS v3.
 * Dùng trong FireCMSApp.tsx thay cho useFirebaseStorageSource.
 *
 * Chiến lược key:
 *   - FireCMS gọi uploadFile với `path` là storagePath được định nghĩa
 *     trong collection (ví dụ: "eneden/animals/seu-dau-do").
 *   - Chúng ta dùng `path` đó làm folder trên Cloudinary.
 *   - Sau khi upload, chúng ta lưu `secure_url` (https://res.cloudinary.com/...)
 *     vào cả `path` lẫn `storageUrl` trong kết quả.
 *   - getDownloadURL nhận lại URL đó và trả về nguyên xi.
 */
export function useCloudinaryStorageSource(): StorageSource {
  return {
    /**
     * Upload file lên Cloudinary.
     * `path` chính là storagePath từ collection config — dùng làm folder.
     */
    uploadFile: async ({
      file,
      path,
      onProgress,
    }: UploadFileProps): Promise<UploadFileResult> => {
      const folder = path ?? "eneden/misc";
      const secureUrl = await uploadToCloudinary(file, folder, onProgress);

      return {
        // path lưu URL thật để getDownloadURL có thể resolve ngay
        path: secureUrl,
        bucket: VIRTUAL_BUCKET,
        storageUrl: secureUrl,
      };
    },

    /**
     * Resolve path/URL thành DownloadConfig.
     * Vì chúng ta lưu thẳng URL của Cloudinary làm `path`, trả về nguyên xi.
     */
    getDownloadURL: async (
      pathOrUrl: string,
      _bucket?: string,
    ): Promise<DownloadConfig> => {
      return {
        url: pathOrUrl,
      };
    },

    /**
     * Lấy File object từ path — không hỗ trợ (Cloudinary không cấp raw file về).
     * Trả về null để FireCMS fallback về hiển thị preview URL.
     */
    getFile: async (_path: string, _bucket?: string): Promise<File | null> => {
      return null;
    },

    /**
     * Xoá file trên Cloudinary cần server-side signed request.
     * Đây là CMS nội bộ nên bỏ qua (no-op).
     * File vật lý còn trên Cloudinary nhưng URL trong Firestore đã bị xoá bởi CMS.
     */
    deleteFile: async (_path: string, _bucket?: string): Promise<void> => {
      console.info(
        "[CloudinaryStorage] deleteFile: File giữ nguyên trên Cloudinary. Chỉ URL trong Firestore bị xoá.",
      );
    },

    /**
     * Liệt kê file trong path — không hỗ trợ ở CMS client (cần Cloudinary Admin API).
     * Trả về danh sách rỗng.
     */
    list: async (
      _path: string,
      _options?: { bucket?: string; maxResults?: number; pageToken?: string },
    ): Promise<StorageListResult> => {
      return { prefixes: [], items: [] };
    },
  };
}
