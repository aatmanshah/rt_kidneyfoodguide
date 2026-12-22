import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [tailwindcss()],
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
});
