import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,        // VERY IMPORTANT for Docker
    port: 3000,        // MUST be 3000
  },
});