// Brutto → Netto Lookup (Steuerklasse I, 2025, ohne Kirchensteuer)
// Werte basieren auf bmf-steuerrechner.de Monatsbeträgen (Näherungswerte)
const GROSS_NET_TABLE = [
  [1000, 862], [1500, 1209], [2000, 1558], [2500, 1873],
  [3000, 2126], [3500, 2368], [4000, 2599], [4500, 2821],
  [5000, 3033], [5500, 3237], [6000, 3435], [7000, 3813],
  [8000, 4173], [10000, 4844], [12000, 5480], [15000, 6500],
];

export function grossToNet(grossMonthly) {
  grossMonthly = Math.max(0, grossMonthly);
  if (grossMonthly === 0) return 0;
  const t = GROSS_NET_TABLE;
  if (grossMonthly <= t[0][0]) return Math.round(grossMonthly * 0.85);
  for (let i = 1; i < t.length; i++) {
    if (grossMonthly <= t[i][0]) {
      const r = (grossMonthly - t[i - 1][0]) / (t[i][0] - t[i - 1][0]);
      return Math.round(t[i - 1][1] + r * (t[i][1] - t[i - 1][1]));
    }
  }
  return Math.round(grossMonthly * 0.53);
}

// Gehalts-Benchmarks: Median-Bruttojahresgehalt (Deutschland, 2024–2025)
// Quellen: gehalt.de, StepStone, Bundesagentur für Arbeit
export const JOBS = {
  fiae: {
    name: 'Fachinformatiker Anwendungsentwicklung',
    shortName: 'Fachinformatiker AE',
    icon: '💻',
    source: 'Gehalt.de / StepStone 2024–2025 · Median · Deutschland · Steuerkl. I',
    levels: [
      { id: 'einsteiger', label: 'Berufseinsteiger',     yearStart: 0,  annualGross: 31000 },
      { id: 'junior',     label: 'Junior Entwickler',    yearStart: 2,  annualGross: 39000 },
      { id: 'mid',        label: 'Mid-Level Entwickler', yearStart: 5,  annualGross: 48000 },
      { id: 'senior',     label: 'Senior Entwickler',    yearStart: 8,  annualGross: 59000 },
      { id: 'lead',       label: 'Lead / Teamleiter',    yearStart: 13, annualGross: 71000 },
    ],
  },
};
