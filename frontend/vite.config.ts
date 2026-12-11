import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": import.meta.dirname ? new URL("./src", import.meta.url).pathname : path.resolve(__dirname, "./src"),
    },
  },
});
