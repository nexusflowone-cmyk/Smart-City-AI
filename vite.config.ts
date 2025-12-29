// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: [
      "localhost",
      ".csb.app", // ✅ allows ALL CodeSandbox subdomains
      "yffht6-5173.csb.app", // ✅ explicit host (optional)
    ],
  },
});
