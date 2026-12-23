// Exporta el hablador: PNG + PDF A5 y PDF A4 con 2 por hoja (300 ppp).
// Uso (desde hablador-nomaad/):  node scripts/render.mjs [carpeta-de-salida]
// Sin internet: REMOTION_LOCAL_FONTS=1 node scripts/render.mjs
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve(process.argv[2] ?? "../PUBLICACIONES-MI-TARJETICA/27-hablador-nomaad");
const browserExecutable = process.env.REMOTION_BROWSER ?? null;
const envVariables = { REMOTION_LOCAL_FONTS: process.env.REMOTION_LOCAL_FONTS ?? "" };
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const jobs = [
  ["Hablador", "hablador-nomaad-A5"],
  ["DosPorHoja", "hablador-nomaad-A4-2-por-hoja"],
];
for (const [id, name] of jobs) {
  const composition = await selectComposition({ serveUrl, id, browserExecutable, envVariables });
  const png = path.join(outDir, `${name}.png`);
  await renderStill({ composition, serveUrl, output: png, imageFormat: "png", browserExecutable, envVariables });
  // PDF a 300 ppp (tamaño físico exacto: A5 = 148×210 mm, A4 = 297×210 mm)
  execFileSync("python3", ["-c", `from PIL import Image; Image.open(r"${png}").convert("RGB").save(r"${png.replace(/\.png$/, ".pdf")}", "PDF", resolution=300.0)`]);
  console.log("✓", name);
}
