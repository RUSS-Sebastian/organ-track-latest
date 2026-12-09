import process from "node:process";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import cspPlugin from "./vite/cspPlugin.js";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  // Same default as src/api/axios.js.
  const apiUrl = env.VITE_API_URL || "http://localhost:8000/api";

  return {
    plugins: [react(), tailwindcss(), cspPlugin(new URL(apiUrl).origin)],
  };
});
