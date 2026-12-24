import { defineCloudflareConfig } from "@opennextjs/cloudflare";

const config = {
  ...defineCloudflareConfig(),
  // OpenNext owns the top-level build and calls Next.js once to compile the app.
  buildCommand: "npm run build:next",
};

export default config;
