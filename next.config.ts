import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Files in /public are already compressed, so they skip the optimizer (it has a monthly quota).
    // Only images uploaded from the back office (Supabase Storage) are optimized.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [640, 828, 1200],
    imageSizes: [96, 256, 384],
    // Logos and offer images uploaded from the back office (Supabase Storage, public bucket).
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
  },
  experimental: {
    // Image uploads go through server actions (bucket limit is 5MB).
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
