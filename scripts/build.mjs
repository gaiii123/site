import fs from "node:fs";
import path from "node:path";
const files = [
  "index.html",
  "styles.css",
  "lab.css",
  "main.js",
  "motion.js",
  "lab.js",
  "config.js",
];
const assets = [
  "inter-latin.woff2",
  "Inter-OFL.txt",
  "sculpture.webp",
  "sculpture-mobile.webp",
  "zerofold-mark.svg",
  "zerofold-mark-dark.svg",
  "zerofold-wordmark.svg",
  "zerofold-wordmark-dark.svg",
  "favicon.svg",
  "zerofold-social.png",
];
fs.mkdirSync("dist/assets", { recursive: true });
// Remove only known source-only artifacts emitted by earlier builds.
for (const oldAsset of [
  "inter.woff2",
  "sculpture.svg",
  "sculpture-wire.svg",
  "sculpture-wire.webp",
]) {
  const target = path.join("dist/assets", oldAsset);
  if (fs.existsSync(target)) fs.unlinkSync(target);
}
for (const file of files) fs.copyFileSync(file, path.join("dist", file));
for (const file of assets)
  fs.copyFileSync(path.join("assets", file), path.join("dist/assets", file));
console.log(
  "Static production files copied to dist/. No compilation or runtime dependencies.",
);
