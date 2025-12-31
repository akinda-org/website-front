import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [
    react({
      // babel: {
      //   plugins: [
      //     [
      //       '@locator/babel-jsx',
      //       {
      //         env: 'development',
      //       },
      //     ],
      //   ],
      // },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    host: true,
    port: 8000,
  },
  preview: {
    host: true,
    port: 4173,
  },
  build: {
    // Optimize build performance
    target: "esnext",
    minify: "esbuild",
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks for better caching
          vendor: ["react", "react-dom"],
          antd: ["antd", "@ant-design/icons"],
          charts: ["recharts", "@ant-design/plots"],
          editor: [
            "@ckeditor/ckeditor5-build-classic",
            "@ckeditor/ckeditor5-react",
          ],
          utils: ["axios", "classnames", "framer-motion"],
        },
      },
    },
    // Increase chunk size warning limit
    chunkSizeWarningLimit: 1000,
  },
  // Optimize dependencies
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "antd",
      "@ant-design/icons",
      "recharts",
      "@ant-design/plots",
      "axios",
      "classnames",
      "framer-motion",
    ],
  },
});
