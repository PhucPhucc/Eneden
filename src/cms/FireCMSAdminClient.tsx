"use client";

import { FireCMSi18nProvider } from "@firecms/core";
import { useMemo } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { FireCMSApp } from "@/cms/FireCMSApp";

/** Must match Next.js route: app/(cms)/cms/admin/[[...path]] */
export const CMS_BASE_PATH = "/cms/admin";

export function FireCMSAdminClient() {
  const router = useMemo(
    () =>
      createBrowserRouter([{ path: "*", element: <FireCMSApp /> }], {
        basename: CMS_BASE_PATH,
      }),
    [],
  );

  return (
    <FireCMSi18nProvider locale="en">
      <RouterProvider router={router} future={{ v7_startTransition: true }} />
    </FireCMSi18nProvider>
  );
}
