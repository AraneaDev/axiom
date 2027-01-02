/**
 * The sRGB luminance of #rrggbb, as WCAG measures it.
 * @param hex
 */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const part = parseInt(hex.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * The style of a label in the colour someone chose: black or white text, whichever reads best.
 * @param color - The chosen colour as #rrggbb. Anything else gives nothing.
 */
export function labelStyle(
  color?: string | null,
): { backgroundColor: string; color: string } | undefined {
  if (!color || !/^#[0-9a-f]{6}$/i.test(color)) return undefined;
  // Above this luminance black has the higher contrast of the two
  return { backgroundColor: color, color: luminance(color) > 0.179 ? '#000000' : '#ffffff' };
}
