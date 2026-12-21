import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ["bcryptjs", "mysql2", "mariadb"],
};

export default nextConfig;
