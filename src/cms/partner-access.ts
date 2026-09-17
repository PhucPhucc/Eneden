/**
 * Trạng thái quyền CMS của người dùng hiện tại đang đăng nhập.
 *
 * FireCMS's `permissions` callback (per collection) chạy đồng bộ và không có
 * quyền truy cập trực tiếp vào custom claims trong token — chỉ `Authenticator`
 * (async) mới đọc được `getIdTokenResult()`. Vì vậy `admin-authenticator.ts`
 * cache lại kết quả claim vào module state này ngay sau khi xác thực, để các
 * collection (`parks-collection.ts`, `park-animal-records-collection.ts`) đọc
 * lại và giới hạn quyền sửa theo `partnerParkSlug`.
 *
 * Đây là giải pháp đơn giản cho MVP — chỉ gợi ý UX trên CMS. Ràng buộc bảo mật
 * thật sự luôn nằm ở `firestore.rules`.
 */
export interface PartnerAccess {
  isAdmin: boolean;
  isMedia: boolean;
  partnerParkSlug: string | null;
}

let currentAccess: PartnerAccess = {
  isAdmin: false,
  isMedia: false,
  partnerParkSlug: null,
};

export function setPartnerAccess(access: PartnerAccess) {
  currentAccess = access;
}

export function getPartnerAccess(): PartnerAccess {
  return currentAccess;
}
