import suid from "@suid/vite-plugin";
import devtools from "solid-devtools/vite";
import unocss from "unocss/vite";
import { defineConfig } from "vite";
import solid from "vite-plugin-solid";

export default defineConfig({
  plugins: [
    // ensure unocss is listed before solid
    unocss(),
    solid(),
    suid(),
    devtools(),
  ],
  resolve: {
    alias: {
      "@": new URL("src", import.meta.url).pathname,
    },
  },
  server: {
    port: 3000,
  },
  build: {
    target: "esnext",
  },
});
