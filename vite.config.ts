import { rmSync } from "node:fs";
import path from "node:path";
import vite from "vite";
import vue from "@vitejs/plugin-vue";
import electron from "vite-electron-plugin";
import { customStart, loadViteEnv } from "vite-electron-plugin/plugin";
import pkg from "./package.json";

const { defineConfig } = vite;

export default defineConfig(({ mode }: { mode: string }) => {
  const env = vite.loadEnv(mode, process.cwd(), "");
  if (!env.VITE_API_URL) {
    throw new Error(
      `[vite] Missing VITE_API_URL for mode "${mode}". Please define it in .env.${mode} or .env.`,
    );
  }
  rmSync("dist-electron", { recursive: true, force: true });

  return {
    resolve: {
      alias: {
        "@": path.join(__dirname, "src"),
      },
    },
    css: {},
    define: {
      __VITE_API_URL__: JSON.stringify(env.VITE_API_URL),
    },
    plugins: [
      vue(),
      electron({
        include: ["electron"],
        plugins: [
          ...(process.env.VSCODE_DEBUG
            ? [
                customStart(() =>
                  console.log("[startup] Electron App"),
                ),
              ]
            : []),
          loadViteEnv(),
        ],
      }),
    ],
    server: process.env.VSCODE_DEBUG
      ? (() => {
          const url = new URL(pkg.debug.env.VITE_DEV_SERVER_URL);
          return {
            host: url.hostname,
            port: +url.port,
          };
        })()
      : undefined,
    clearScreen: false,
    build: {
      sourcemap: false,
      cssCodeSplit: true,
      chunkSizeWarningLimit: 700,
    },
  };
});
