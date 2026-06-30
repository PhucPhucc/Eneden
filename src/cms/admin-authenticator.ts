import type { Authenticator } from "@firecms/core";
import type { FirebaseApp } from "firebase/app";
import type { User as FirebaseUser } from "firebase/auth";
import { getAuth } from "firebase/auth";

export function createAdminAuthenticator(
  firebaseApp: FirebaseApp,
): Authenticator<FirebaseUser> {
  return async ({ user }) => {
    if (!user) return false;

    const firebaseUser = getAuth(firebaseApp).currentUser;
    if (!firebaseUser) return false;

    const token = await firebaseUser.getIdTokenResult(true);
    return token.claims.admin === true;
  };
}

export const CMS_ACCESS_DENIED_MESSAGE =
  "Tài khoản chưa có quyền admin. Chạy: npm run cms:set-admin -- your@gmail.com";
