import type { Authenticator } from "@firecms/core";
import type { FirebaseApp } from "firebase/app";
import type { User as FirebaseUser } from "firebase/auth";
import { getAuth } from "firebase/auth";

import { setPartnerAccess } from "@/cms/partner-access";

export function createAdminAuthenticator(
  firebaseApp: FirebaseApp,
): Authenticator<FirebaseUser> {
  return async ({ user }) => {
    if (!user) return false;

    const firebaseUser = getAuth(firebaseApp).currentUser;
    if (!firebaseUser) return false;

    const token = await firebaseUser.getIdTokenResult(true);
    const isAdmin = token.claims.admin === true;
    const partnerParkSlug =
      typeof token.claims.partnerParkSlug === "string"
        ? token.claims.partnerParkSlug
        : null;

    setPartnerAccess({ isAdmin, partnerParkSlug });

    // Admin: toàn quyền. Đối tác vườn (`partnerParkSlug`): chỉ vào được CMS để
    // sửa dữ liệu vườn của mình — giới hạn cụ thể nằm ở permissions() từng
    // collection (parks, parkAnimalRecords).
    return isAdmin || partnerParkSlug !== null;
  };
}

export const CMS_ACCESS_DENIED_MESSAGE =
  "Tài khoản chưa có quyền truy cập. Chạy: npm run cms:set-admin -- your@gmail.com (admin) hoặc npm run cms:set-partner -- your@gmail.com <park-slug> (đối tác vườn)";
