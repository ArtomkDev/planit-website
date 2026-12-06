import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Static export is applied to `next build` only. In `next dev`, output: "export"
// makes every unknown dynamic URL (/uk/typo) throw "missing param in
// generateStaticParams()" instead of rendering the global 404 page.
const nextConfig: NextConfig = {
  output: process.env.NODE_ENV === "production" ? "export" : undefined,
  experimental: {
    globalNotFound: true,
    optimizePackageImports: ["@phosphor-icons/react", "framer-motion"],
  },
};

export default withNextIntl(nextConfig);
