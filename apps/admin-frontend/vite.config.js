import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 5174,

    // Forward API and uploaded image requests to Admin API
    proxy: {
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },

      // Forward poster image requests to Admin API
      "/uploads": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
});
