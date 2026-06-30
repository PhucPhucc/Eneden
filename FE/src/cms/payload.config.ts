import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import path from "path";
import { buildConfig } from "payload";
import sharp from "sharp";
import { fileURLToPath } from "url";

import { Animals } from "./collections/Animals";
import { Regions } from "./collections/Regions";
import { Users } from "./collections/Users";
import { syncAllToPrisma } from "./sync/backfill";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  // CMS admin panel route — accessible at /cms/admin
  routes: {
    admin: "/cms/admin",
    api: "/cms/api",
  },
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
      importMapFile: path.resolve(dirname, "importMap.ts"),
    },
    meta: {
      titleSuffix: "— Eneden CMS",
    },
  },
  collections: [Users, Animals, Regions],
  onInit: async (payload) => {
    try {
      await syncAllToPrisma(payload);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      payload.logger.error(`CMS → Prisma backfill failed: ${message}`);
    }
  },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET ?? "change-in-production-min-32-chars!!",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: postgresAdapter({
    pool: {
      connectionString:
        process.env.DATABASE_URL ||
        "postgresql://eneden:eneden@localhost:5432/eneden_db",
    },
    // Use a separate schema so Payload tables don't conflict with main API tables
    schemaName: "cms",
    push: true,
  }),
  sharp,
});
