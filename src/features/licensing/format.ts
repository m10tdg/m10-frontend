// Display helpers for plans and licenses.
export const localeOf = (lang: string) => (lang === "tr" ? "tr-TR" : lang === "de" ? "de-DE" : "en-US");

/** "$49.00", or null for custom pricing. */
export function formatPrice(priceCents: number | null, currency: string, lang: string): string | null {
  if (priceCents === null) return null;
  try {
    return new Intl.NumberFormat(localeOf(lang), { style: "currency", currency }).format(priceCents / 100);
  } catch {
    return `${(priceCents / 100).toFixed(2)} ${currency}`;
  }
}

/** Formats a YYYY-MM-DD date without shifting it across time zones. */
export function formatDay(day: string | null, lang: string): string {
  if (!day) return "—";
  const [y, m, d] = day.split("-").map(Number);
  return new Intl.DateTimeFormat(localeOf(lang), { dateStyle: "medium", timeZone: "UTC" }).format(Date.UTC(y, m - 1, d));
}

/** Whole days from today until a YYYY-MM-DD date (negative when past). */
export function daysUntil(day: string): number {
  const [y, m, d] = day.split("-").map(Number);
  const now = new Date();
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86_400_000);
}

