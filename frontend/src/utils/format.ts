// ── Formatierung ─────────────────────────────────────────────────────────────

export function fmt(n: number): string {
  if (n >= 1e6)
    return (n / 1e6).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " Mio. €";
  if (n >= 1e3) return Math.round(n).toLocaleString("de-DE") + " €";
  return n.toLocaleString("de-DE", { maximumFractionDigits: 0 }) + " €";
}

export function fmtFull(n: number): string {
  return Math.round(n).toLocaleString("de-DE") + " €";
}

export function pctOf(a: number, b: number): string {
  return b > 0 ? ((a / b) * 100).toFixed(1).replace(".", ",") + " %" : "—";
}

export const MONTH_NAMES = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];

/** Label für eine Chart-Zeile: bei Monats-/Quartalsschritten Monatsangabe. */
export function rowLabel(month: number, stepMonths: number): string {
  if (month === 0) return "Start";
  if (stepMonths >= 12) return `Jahr ${month / 12}`;
  const y = Math.floor(month / 12);
  const m = month % 12;
  if (m === 0) return `Jahr ${y}`;
  return y > 0 ? `J${y} M${m}` : `Monat ${m}`;
}
