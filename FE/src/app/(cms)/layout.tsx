import '@payloadcms/next/css';
import { RootLayout, handleServerFunctions } from '@payloadcms/next/layouts';
import { importMap } from '@/cms/importMap';
import configPromise from '@/cms/payload.config';
import type { ServerFunctionClient } from 'payload';
import React from 'react';

export const metadata = {
  title: 'Eneden CMS',
  description: 'Admin panel for Eneden wildlife content management.',
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  const serverFunction: ServerFunctionClient = async function (args) {
    'use server';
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
