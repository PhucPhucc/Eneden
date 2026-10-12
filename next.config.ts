import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image (see Dockerfile).
  output: "standalone",
  reactCompiler: true,
  // Keep local production checks within a predictable memory budget; Vercel
  // build machines scale RAM with vCPUs, so let Next pick the worker count there.
  // experimental: process.env.VERCEL ? {} : { cpus: 4 },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
      },
      // Existing catalog image hosts; new CMS media should use Cloudinary.
      {
        protocol: "https",
        hostname: "images.baoangiang.com.vn",
      },
      {
        protocol: "https",
        hostname: "cdnmedia.baotintuc.vn",
      },
      {
        protocol: "https",
        hostname: "blogger.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "seudongthap.vn",
      },
    ],
    formats: ["image/avif", "image/webp"],
  },
  allowedDevOrigins: [
    "192.168.88.182",
    "192.168.88.239",
    "*.trycloudflare.com",
  ],
  transpilePackages: ["@firecms/core", "@firecms/firebase"],
};

export default withNextIntl(nextConfig);
