import { continueRender, delayRender, staticFile } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import localFonts from "./local-fonts.json";

/** Inter (texto) y Fraunces (wordmark). Con REMOTION_LOCAL_FONTS=1 usa las copias de /public/fonts. */
const useLocal = typeof process !== "undefined" && Boolean(process.env.REMOTION_LOCAL_FONTS);
if (useLocal) {
  const handle = delayRender("Fuentes locales");
  Promise.all(
    localFonts.map((f) => {
      const face = new FontFace(f.family, `url(${staticFile(f.file)}) format('woff2')`, { weight: f.weight, style: f.style, unicodeRange: f.unicodeRange });
      document.fonts.add(face);
      return face.load();
    }),
  ).finally(() => continueRender(handle));
} else {
  loadInter("normal", { weights: ["400", "600", "800"], subsets: ["latin", "latin-ext"] });
  loadFraunces("normal", { weights: ["700"], subsets: ["latin", "latin-ext"] });
}

export const FONT = {
  text: "Inter, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif",
  brand: "Fraunces, Georgia, serif",
} as const;
