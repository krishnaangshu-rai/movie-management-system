import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 5173,

    // Forward API and uploaded image requests to User API
    proxy: {
      "/api": {
        target: "http://localhost:4001",
        changeOrigin: true,
      },

      // Forward poster image requests to User API
      "/uploads": {
        target: "http://localhost:4001",
        changeOrigin: true,
      },
    },
  },
});
