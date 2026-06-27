import "@payloadcms/next/css";

import { handleServerFunctions, RootLayout } from "@payloadcms/next/layouts";
import type { ServerFunctionClient } from "payload";
import React from "react";

import { importMap } from "@/cms/importMap";
import configPromise from "@/cms/payload.config";

export const metadata = {
  title: "Eneden CMS",
  description: "Admin panel for Eneden wildlife content management.",
};

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const serverFunction: ServerFunctionClient = async function (args) {
    "use server";
    return handleServerFunctions({
      ...args,
      config: configPromise,
      importMap,
    });
  };

  return (
    <RootLayout
      config={configPromise}
      importMap={importMap}
      serverFunction={serverFunction}
    >
      {children}
    </RootLayout>
  );
}
