import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";
import { htmlPlugin, isOn, movedRedirects, pickStage, serveConfigPlugin } from "./build/renaltracker.js";

// kidneyfoodguide.com. The RenalTracker pages here always show the waitlist version; renaltracker.com has its own
// build (vite.renaltracker.config.js).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, "RENALTRACKER_");
  return {
    plugins: [
      tailwindcss(),
      htmlPlugin("renaltracker-stage", (html) => pickStage(html, false)),
      isOn(env.RENALTRACKER_MOVED) && serveConfigPlugin(movedRedirects),
    ],
    build: {
      rollupOptions: {
        input: {
          main: resolve(__dirname, "index.html"),
          book: resolve(__dirname, "book/index.html"),
          bookThankYou: resolve(__dirname, "book/thank-you/index.html"),
          fallrecipes: resolve(__dirname, "fallrecipes/index.html"),
          fallrecipesThankYou: resolve(__dirname, "fallrecipes/thank-you/index.html"),
          renaltracker: resolve(__dirname, "renaltracker/index.html"),
          renaltrackerPrivacy: resolve(__dirname, "renaltracker/privacy/index.html"),
          renaltrackerTerms: resolve(__dirname, "renaltracker/terms/index.html"),
          renaltrackerHealthData: resolve(__dirname, "renaltracker/consumer-health-data/index.html"),
        },
      },
    },
  };
});
