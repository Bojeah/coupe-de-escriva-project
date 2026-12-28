import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import process from "node:process";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [
      react(),
      // VitePWA({
      //   strategies: "injectManifest",
      //   srcDir: "src/custom-sw",
      //   filename: "my-sw.ts",
      // }),
    ],
    resolve: {
      alias: {
        "@": "/src",
      },
    },
    server: {
      host: "0.0.0.0",
      proxy: {
        "/backend": {
          target: env.VITE_BACKEND_URL || "http://127.0.0.1:3000",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/backend/, "") || "/",
        },
      },
    },
  };
});
