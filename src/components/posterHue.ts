import { useEffect, useState } from "react";

/** Finds the strongest color in RGBA pixels as a hue, or null for gray art. */
export function strongestHue(pixels: ArrayLike<number>) {
  const weight = new Array<number>(24).fill(0);
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]].map(
      (x) => x / 255,
    );
    const max = Math.max(r, g, b),
      range = max - Math.min(r, g, b);
    if (max < 0.3 || range / max < 0.45) continue;
    const sector =
      max === r
        ? ((g - b) / range + 6) % 6
        : max === g
          ? (b - r) / range + 2
          : (r - g) / range + 4;
    // Vivid pixels count most, so skin and paper tones do not win.
    weight[Math.round(sector * 4) % 24] += (range / max) ** 3 * max;
  }
  const best = Math.max(...weight);
  return best > 0 ? weight.indexOf(best) * 15 : null;
}

/** Main hue of a poster, so a pass follows its event even after a new upload. */
export function usePosterHue(src?: string) {
  const [found, setFound] = useState<{ src: string; hue: number }>();
  useEffect(() => {
    if (!src) return;
    let current = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 64;
        canvas.height = 36;
        const draw = canvas.getContext("2d")!;
        draw.drawImage(img, 0, 0, 64, 36);
        const hue = strongestHue(draw.getImageData(0, 0, 64, 36).data);
        if (current && hue !== null) setFound({ src, hue });
      } catch {
        // Without readable pixels the pass keeps the festival red.
      }
    };
    img.src = src;
    return () => {
      current = false;
    };
  }, [src]);
  return found && found.src === src ? found.hue : 0;
}
