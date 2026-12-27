import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [tailwindcss(), react()],
  server: {
    port: 3000,
    // Sends API requests to FastAPI
    proxy: { "/api": "http://127.0.0.1:8000" },
  },
});
