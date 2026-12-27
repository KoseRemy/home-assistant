/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: "/dashboard",

  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:8000/api/:path*",
        basePath: false,
      },
    ];
  },

  async redirects() {
    return [
      { source: "/", destination: "/dashboard", basePath: false, permanent: false },
    ];
  },

  /* config options here */
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};



export default nextConfig;
