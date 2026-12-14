// Colour: a brand hex in, a full palette out (tints, shades, the right ink on top).

export const unhex = (s) => {
  const m = String(s || "").trim().replace("#", "");
  const full = m.length === 3 ? m.split("").map((c) => c + c).join("") : m;
  if (!/^[0-9a-f]{6}$/i.test(full)) throw new Error(`Not a colour: ${s} (use a hex like #FF5A1F)`);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
};
export const hex = (rgb) => "#" + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("").toUpperCase();

const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
export const luminance = (h) => { const [r, g, b] = typeof h === "string" ? unhex(h) : h; return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
export const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

export function mix(a, b, t) {
  const A = unhex(a), B = unhex(b);
  return hex(A.map((v, i) => v + (B[i] - v) * t));
}

export function rgb2hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
export function hsl2rgb([h, s, l]) {
  h = ((h % 360) + 360) % 360 / 360;
  if (!s) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}

/** Ink (near-black or white) that reads on a background. */
export const inkOn = (bg, dark = "#111111", light = "#FFFFFF") => (contrast(bg, dark) >= contrast(bg, light) ? dark : light);

/**
 * The palette every look draws from.
 *   brand      the brand colour as given
 *   onBrand    text on the brand colour
 *   deep       the brand, dark enough to be text on paper (>= 4.5:1 on white)
 *   tint       a whisper of the brand (backgrounds)
 *   soft       a light brand (cards, chips)
 *   shade      a dark brand (dark backgrounds)
 */
export function palette(brandHex) {
  const brand = hex(unhex(brandHex));
  const [h, s] = rgb2hsl(unhex(brand));
  let deep = brand;
  for (let i = 0; i < 40 && contrast(deep, "#FFFFFF") < 4.6; i++) deep = mix(deep, "#000000", 0.06);
  // Darkened yellows and limes turn olive: those brands write their accents in ink instead.
  const muddy = h >= 40 && h <= 85 && s > 0.35;
  if (muddy) deep = "#141414";
  let bright = brand; // readable on near-black
  for (let i = 0; i < 40 && contrast(bright, "#0B0B0F") < 4.6; i++) bright = mix(bright, "#FFFFFF", 0.06);
  const tint = hex(hsl2rgb([h, Math.min(s, 0.55), 0.955]));
  const soft = hex(hsl2rgb([h, Math.min(s, 0.7), 0.88]));
  const shade = hex(hsl2rgb([h, Math.min(s, 0.45), 0.13]));
  const second = hex(hsl2rgb([h + 150, Math.max(0.5, Math.min(s, 0.85)), 0.6])); // a complementary accent, used sparingly
  return { brand, onBrand: inkOn(brand), deep, bright, muddy, tint, soft, shade, second, light: luminance(brand) > 0.45 };
}
