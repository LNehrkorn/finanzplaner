export function fmt(n) {
  if (n >= 1e6) return (n / 1e6).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' Mio. €';
  if (n >= 1e3) return Math.round(n).toLocaleString('de-DE') + ' €';
  return n.toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) + ' €';
}

export function pctOf(a, b) {
  return b > 0 ? ((a / b) * 100).toFixed(1) + ' %' : '—';
}
