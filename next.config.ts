import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Plain HTML, CSS and JavaScript files: there is no server to send a list to.
  output: "export",
  // GitHub Pages serves the site from /cin_checker. Other hosts leave this empty.
  basePath: process.env.PAGES_BASE_PATH ?? "",
};

export default nextConfig;
