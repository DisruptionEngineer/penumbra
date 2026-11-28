// Copies Cesium's runtime assets (Workers, Assets, Widgets, ThirdParty) into
// public/cesium so Vite serves them in dev and copies them into dist on build.
import { cpSync, existsSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "node_modules", "cesium", "Build", "Cesium");
const target = join(root, "public", "cesium");

if (!existsSync(source)) {
  throw new Error(`Cesium build not found at ${source}; run npm install first`);
}
rmSync(target, { recursive: true, force: true });
for (const dir of ["Workers", "ThirdParty", "Assets", "Widgets"]) {
  cpSync(join(source, dir), join(target, dir), { recursive: true });
}
console.log(`copied Cesium runtime to ${target}`);
