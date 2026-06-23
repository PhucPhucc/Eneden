import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import path from 'path';
import { buildConfig } from 'payload';
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { Animals } from './collections/Animals';
import { Regions } from './collections/Regions';
import { Users } from './collections/Users';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  // CMS admin panel route — accessible at /cms/admin
  routes: {
    admin: '/cms/admin',
    api: '/cms/api',
  },
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: '— Eneden CMS',
    },
  },
  collections: [Users, Animals, Regions],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET ?? 'change-in-production-min-32-chars!!',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL,
    },
    // Use a separate schema so Payload tables don't conflict with main API tables
    schemaName: 'cms',
  }),
  sharp,
});
