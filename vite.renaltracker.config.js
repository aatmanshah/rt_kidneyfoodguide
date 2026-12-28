import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { cpSync } from "node:fs";
import { resolve } from "node:path";
import { htmlPlugin, isOn, pickStage, serveConfigPlugin, toRootPaths, usedImages } from "./build/renaltracker.js";

// renaltracker.com: the pages in renaltracker/, served from the root of their own site. It has no analytics, and none
// of the book site's pages, downloads or images.
const root = resolve(__dirname, "renaltracker");
const publicDir = resolve(__dirname, "public");
const outDir = resolve(__dirname, "dist-renaltracker");

const images = new Set();

const copyUsedImages = {
  name: "copy-used-images",
  apply: "build",
  closeBundle() {
    for (const image of images) cpSync(resolve(publicDir, `.${image}`), resolve(outDir, `.${image}`));
  },
};

export default defineConfig(({ mode }) => {
  const launched = isOn(loadEnv(mode, __dirname, "RENALTRACKER_").RENALTRACKER_LAUNCHED);
  return {
    root,
    envDir: __dirname,
    publicDir,
    plugins: [
      tailwindcss(),
      htmlPlugin("renaltracker-pages", (html) => {
        const page = toRootPaths(pickStage(html, launched));
        usedImages(page).forEach((image) => images.add(image));
        return page;
      }),
      copyUsedImages,
      serveConfigPlugin({
        // Links that already use the old path keep working here too.
        redirects: [
          { source: "/renaltracker", destination: "/", type: 301 },
          { source: "/renaltracker/:path*", destination: "/:path*", type: 301 },
          { source: "/blog", destination: "https://blog.renaltracker.com/", type: 301 },
        ],
        headers: [
          {
            source: "**",
            headers: [
              { key: "X-Content-Type-Options", value: "nosniff" },
              { key: "X-Frame-Options", value: "DENY" },
              { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
              { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
            ],
          },
        ],
      }),
    ],
    build: {
      outDir,
      emptyOutDir: true,
      copyPublicDir: false,
      rollupOptions: {
        input: {
          home: resolve(root, "index.html"),
          privacy: resolve(root, "privacy/index.html"),
          terms: resolve(root, "terms/index.html"),
          healthData: resolve(root, "consumer-health-data/index.html"),
          notFound: resolve(root, "404.html"),
        },
      },
    },
  };
});
