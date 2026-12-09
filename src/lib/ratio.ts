/** Greatest common divisor (Euclid). */
export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

/** Reduced ratio label from exact pixel dimensions, e.g. (180, 70) -> "18:7". */
export function ratioLabel(width: number, height: number): string {
  const g = gcd(width, height);
  return `${Math.round(width) / g}:${Math.round(height) / g}`;
}

/**
 * Source of truth for the aspect ratio: exact width ÷ height.
 * No rounding, no approximation — anywhere in the app.
 */
export function aspectOf(width: number, height: number): number {
  if (width <= 0 || height <= 0) return 1;
  return width / height;
}

/** Parse a user-entered pixel dimension (integer 1..4000). Null when invalid. */
export function parseDimension(value: string): number | null {
  const v = Number(String(value).trim());
  if (!Number.isInteger(v) || v < 1 || v > 4000) return null;
  return v;
}

/** Parse a user-entered KB size (>0..4000, decimals rounded to 0.1). Null when invalid. */
export function parseKB(value: string): number | null {
  const v = Number(String(value).trim());
  if (!Number.isFinite(v) || v <= 0 || v > 4000) return null;
  return Math.round(v * 10) / 10;
}
