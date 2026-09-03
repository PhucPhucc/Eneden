"use client";

import dynamic from "next/dynamic";

const FireCMSAdminClient = dynamic(
  () =>
    import("@/cms/FireCMSAdminClient").then((mod) => mod.FireCMSAdminClient),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-screen items-center justify-center bg-surface-950 text-text-primary-dark">
        <div
          aria-label="Loading CMS"
          className="size-8 animate-spin rounded-full border-2 border-current border-t-transparent"
          role="status"
        />
      </div>
    ),
  },
);

export default function CMSAdminPage() {
  return <FireCMSAdminClient />;
}
