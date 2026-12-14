import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

// GitHub Pages serves a project site from https://<user>.github.io/<repo>/,
// so the build needs a base path when it runs there.
const pagesRepo = "operations-hub-demo";
const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  turbopack: {
    root: projectRoot,
  },
  ...(isGithubPages
    ? {
        output: "export" as const,
        basePath: `/${pagesRepo}`,
        assetPrefix: `/${pagesRepo}/`,
        images: { unoptimized: true },
        trailingSlash: true,
      }
    : {}),
};

export default nextConfig;
