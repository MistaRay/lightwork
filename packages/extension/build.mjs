import { build } from "esbuild";
import { cpSync, mkdirSync } from "node:fs";

mkdirSync("dist", { recursive: true });

await build({
  entryPoints: {
    background: "src/background.ts",
    content: "src/content.ts",
    popup: "src/popup.ts",
  },
  bundle: true,
  format: "esm",
  target: "chrome110",
  outdir: "dist",
});

cpSync("static", "dist", { recursive: true });
console.log("Extension built to dist/. Load it via chrome://extensions → Load unpacked.");
