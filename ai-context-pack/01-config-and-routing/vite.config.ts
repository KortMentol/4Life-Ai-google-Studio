import react from "@vitejs/plugin-react";
import { resolve } from "path";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => {
  return {
    plugins: [react()],
    css: {
      devSourcemap: true,
    },
    // Conditionally configure esbuild to drop logs ONLY during production build
    esbuild: {
      drop: mode === "production" ? ["console", "debugger"] : [],
    },
    build: {
      target: "es2022",
      sourcemap: false,
      rollupOptions: {
        input: {
          main: resolve(__dirname, "index.html"),
        },
        output: {
          assetFileNames: (assetInfo) => {
            if (!assetInfo.name) return "assets/[name]-[hash][extname]";
            let extType = assetInfo.name.split(".").at(-1)?.toLowerCase() ?? "other";
            if (/^(png|jpe?g|svg|gif|tiff|bmp|ico|webp|avif)$/i.test(extType)) {
              extType = "img";
            } else if (/^(woff2?|ttf|otf|eot)$/i.test(extType)) {
              extType = "fonts";
            }
            return `assets/${extType}/[name]-[hash][extname]`;
          },
          chunkFileNames: "assets/js/[name]-[hash].js",
          entryFileNames: "assets/js/[name]-[hash].js",
          manualChunks(id) {
            if (id.includes("node_modules")) {
              if (/[\\/]node_modules[\\/](?:react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(id)) {
                return "vendor-react";
              }
              if (id.includes("framer-motion")) return "vendor-framer-motion";
              if (id.includes("gsap")) return "vendor-gsap";
              if (id.includes("swiper")) return "vendor-swiper";
              if (/[\\/]node_modules[\\/]ogl(?:[\\/]|$)/.test(id)) return "vendor-webgl";
            }
            if (id.includes("/src/lib/webgl-fluid/")) return "webgl-fluid";
            return undefined;
          },
        },
      },
    },
    server: {
      port: 3000,
      strictPort: false,
      host: "0.0.0.0",
      open: false,
      hmr: process.env.DISABLE_HMR !== "true",
      watch: process.env.DISABLE_HMR === "true" ? null : {},
    },
    resolve: {
      alias: {
        "@": resolve(__dirname, "src"),
      },
    },
  };
});
