import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [vue()],
  build: { chunkSizeWarningLimit: 6000 },
  test: { environment: "node", include: ["src/**/*.test.js"] },
});
