import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "**",
      },
    ],
    formats: ["image/avif", "image/webp"],
  },
};

export default async () => {
  const config = withNextIntl(nextConfig);
  if (process.env.PAYLOAD_ENABLED === "true") {
    const { withPayload } = await import("@payloadcms/next/withPayload");
    return withPayload(config);
  }
  return config;
};
