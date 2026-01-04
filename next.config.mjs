/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    serverComponentsExternalPackages: ["pdfkit"],
  },
  webpack: (config) => {
    config.resolve.alias["canvas"] = false; // Évite canvas deps
    return config;
  },
}

export default nextConfig


