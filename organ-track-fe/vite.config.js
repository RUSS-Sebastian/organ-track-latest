import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import cspPlugin from "./vite/cspPlugin.js";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiUrl = env.VITE_API_URL || "http://127.0.0.1:8000/api";

  return {
    plugins: [react(), tailwindcss(), cspPlugin(new URL(apiUrl).origin)],
  };
});
