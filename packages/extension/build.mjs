import { build } from "esbuild";
import { cpSync, mkdirSync } from "node:fs";
import sharp from "sharp";

mkdirSync("dist", { recursive: true });

// Canonical logo lives in the dashboard's public dir; rasterize it into the
// PNG sizes Chrome expects for extension icons.
const logoSvg = "../dashboard/public/logo.svg";
for (const size of [16, 32, 48, 128]) {
  await sharp(logoSvg, { density: 300 })
    .resize(size, size)
    .png()
    .toFile(`dist/icon-${size}.png`);
}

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
