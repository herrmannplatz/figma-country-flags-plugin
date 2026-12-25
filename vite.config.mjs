import { readFile } from "node:fs/promises";
import { optimize } from "svgo";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import svgoConfig from "./svgo.config.js";

// Loads "*.svg?flag" as SVG source, after fixing flags that break in Figma
const flagLoader = {
  name: "flag-loader",
  enforce: "pre",
  async load(id) {
    if (!id.endsWith(".svg?flag")) return;
    const path = id.slice(0, -"?flag".length);
    const { data } = optimize(await readFile(path, "utf8"), {
      path,
      ...svgoConfig,
    });
    return { code: `export default ${JSON.stringify(data)}`, moduleType: "js" };
  },
};

// Builds the plugin UI. Figma needs it as one self-contained HTML file.
export default defineConfig({
  root: "ui-src",
  plugins: [flagLoader, viteSingleFile()],
  build: {
    outDir: "../dist",
    emptyOutDir: false, // dist/code.js is built separately
    chunkSizeWarningLimit: 10000, // all flags are bundled
    rollupOptions: { input: "ui-src/ui.html" },
  },
});
