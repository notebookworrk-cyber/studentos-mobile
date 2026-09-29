/**
 * Applies an alpha to a 6-digit hex colour, returning an rgba() string.
 * Use for tinted fills; the glass tokens already store rgba() directly.
 */
export function withAlpha(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const RGBA = /rgba\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\)/;

/**
 * Replaces the alpha of an `rgba(r, g, b, a)` value; anything else passes through
 * unchanged. Backs the glass intensity control (spec 10.3: opacity +/-10%).
 */
export function setRgbaAlpha(value: string, alpha: number): string {
  const match = RGBA.exec(value);
  if (!match) return value;
  const clamped = Math.min(1, Math.max(0, alpha));
  return `rgba(${match[1]}, ${match[2]}, ${match[3]}, ${clamped})`;
}

/** Alpha currently carried by an `rgba()` value, or null when it is not one. */
export function getRgbaAlpha(value: string): number | null {
  const match = RGBA.exec(value);
  return match ? Number(match[4]) : null;
}
