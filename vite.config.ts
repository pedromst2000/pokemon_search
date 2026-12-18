import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

/** Third-party libraries split into their own (cacheable) chunk */
const vendorChunk = (id: string): string | undefined => {
  if (!id.includes("node_modules")) return;
  if (/[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return "v-react";
  return "v-libs";
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    sourcemap: false,
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: vendorChunk,
        // Hash-only names: every file in /assets can be cached forever (render.yaml)
        entryFileNames: "assets/[hash].js",
        chunkFileNames: "assets/[hash].js",
        assetFileNames: "assets/[hash][extname]",
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    // All UI tests live in src/test and always end with .test.tsx / .test.ts
    include: ["src/test/**/*.test.{ts,tsx}"],
    css: false,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/test/**", "src/main.tsx"],
      reporter: ["text-summary", "text"],
    },
  },
});
