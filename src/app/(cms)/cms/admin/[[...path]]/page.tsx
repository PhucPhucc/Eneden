"use client";

import { CircularProgressCenter } from "@firecms/core";
import dynamic from "next/dynamic";

const FireCMSAdminClient = dynamic(
  () =>
    import("@/cms/FireCMSAdminClient").then((mod) => mod.FireCMSAdminClient),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-screen items-center justify-center bg-surface-950 text-text-primary-dark">
        <CircularProgressCenter />
      </div>
    ),
  },
);

export default function CMSAdminPage() {
  return <FireCMSAdminClient />;
}
