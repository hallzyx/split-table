import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A self-contained server, for the Docker image.
  output: "standalone",
  // Keep the encryption library's WebAssembly files in that server.
  outputFileTracingIncludes: { "/api/*": ["./node_modules/@fhevm/sdk/**/*"] },
  cacheComponents: true,
  partialPrefetching: true,
  // The encryption library loads its own WebAssembly files, so Node must not bundle it.
  serverExternalPackages: ["@fhevm/sdk"],
  turbopack: {
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
