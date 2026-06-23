import { RootPage, generatePageMetadata } from '@payloadcms/next/views';
import { importMap } from '@/cms/importMap';
import configPromise from '@/cms/payload.config';
import type { Metadata } from 'next';

type Args = {
  params: Promise<{ segments?: string[] }>;
  searchParams: Promise<{ [key: string]: string | string[] }>;
};

export async function generateMetadata({ params, searchParams }: Args): Promise<Metadata> {
  return generatePageMetadata({
    config: configPromise,
    params: params as any,
    searchParams,
  });
}

export default function Page({ params, searchParams }: Args) {
  return (
    <RootPage
      config={configPromise}
      importMap={importMap}
      params={params as any}
      searchParams={searchParams}
    />
  );
}
