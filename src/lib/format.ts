/**
 * Format des prix — CHF, norme suisse.
 * Séparateur de milliers : apostrophe ' — décimales : point — suffixe CHF.
 * Ex : 399000 -> "3'990 CHF" ; 95750 -> "957.50 CHF"
 * (Formatage manuel, volontairement sans Intl pour garantir l'hydratation.)
 */
export function formatChf(cents: number, options?: { suffix?: boolean }): string {
  const suffix = options?.suffix !== false;
  const value = Math.round(cents) / 100;
  const isNegative = value < 0;
  const abs = Math.abs(value);
  const intPart = Math.floor(abs);
  const decPart = Math.round((abs - intPart) * 100);

  let intStr = String(intPart);
  let grouped = "";
  while (intStr.length > 3) {
    grouped = "'" + intStr.slice(-3) + grouped;
    intStr = intStr.slice(0, -3);
  }
  grouped = intStr + grouped;

  const decStr = decPart > 0 ? "." + (decPart < 10 ? "0" + decPart : decPart) : "";
  return `${isNegative ? "−" : ""}${grouped}${decStr}${suffix ? " CHF" : ""}`;
}

/** Pourcentage de remise entre prix barré et prix réel, ex : "−43 %" */
export function discountPercent(
  priceCents: number,
  compareAtCents?: number
): string | null {
  if (!compareAtCents || compareAtCents <= priceCents) return null;
  const pct = Math.round((1 - priceCents / compareAtCents) * 100);
  return `−${pct} %`;
}
