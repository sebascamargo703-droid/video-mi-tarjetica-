// Exporta las 7 láminas del carrusel a PNG.
// Uso (desde silla-vacia/):  node scripts/render-carrusel.mjs [carpeta-de-salida] [n1 n2 ...]
// En servidores sin GPU:      REMOTION_GL=swangle node scripts/render-carrusel.mjs
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const [outArg, ...only] = process.argv.slice(2);
const outDir = path.resolve(outArg ?? "../PUBLICACIONES-MI-TARJETICA/25-carrusel-silla-vacia");
const browserExecutable = process.env.REMOTION_BROWSER ?? null;
const envVariables = { REMOTION_LOCAL_FONTS: process.env.REMOTION_LOCAL_FONTS ?? "" };
const chromiumOptions = { gl: process.env.REMOTION_GL ?? "angle" };
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const ids = Array.from({ length: 7 }, (_, i) => String(i + 1).padStart(2, "0")).filter((n) => !only.length || only.includes(n));
for (const n of ids) {
  const id = `Carrusel-${n}`;
  const composition = await selectComposition({ serveUrl, id, browserExecutable, envVariables, chromiumOptions });
  const output = path.join(outDir, `${n}.png`);
  await renderStill({ composition, serveUrl, output, imageFormat: "png", scale: Number(process.env.SCALE ?? 1), browserExecutable, envVariables, chromiumOptions, timeoutInMilliseconds: 300000 });
  console.log("✓", output);
}
