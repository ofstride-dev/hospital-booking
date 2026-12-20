/** @type {import('next').NextConfig} */
const nextConfig = {
  // Serverless API routes are enabled (no static export).
  trailingSlash: false,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;