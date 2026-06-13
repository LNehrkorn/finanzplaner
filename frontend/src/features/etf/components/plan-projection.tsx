import { useMemo } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

/** Angenommene Sparrate für die Vorsimulation eines Plans. */
const MONTHLY = 200;

function eur(v: number): string {
  if (v >= 1_000_000) return (v / 1_000_000).toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " Mio €";
  if (v >= 1000) return Math.round(v / 1000) + "k €";
  return Math.round(v) + " €";
}

const tooltipStyle = {
  background: "var(--surface)",
  border: "1px solid var(--line)",
  borderRadius: 10,
  fontSize: 12,
  boxShadow: "var(--shadow-md)",
} as const;

/**
 * Kleine Wertentwicklungs-Vorschau: projiziert eine feste Sparrate über den
 * Anlagehorizont bei der erwarteten Plan-Rendite (monatliche Verzinsung).
 */
export function PlanProjection({ annualReturn, horizonYears }: { annualReturn: number; horizonYears: number }) {
  const years = Math.max(horizonYears, 10);

  const data = useMemo(() => {
    const r = annualReturn / 100 / 12;
    const out: { year: string; Eingezahlt: number; Wert: number }[] = [];
    let value = 0;
    for (let m = 1; m <= years * 12; m++) {
      value = (value + MONTHLY) * (1 + r);
      if (m % 12 === 0) {
        const y = m / 12;
        out.push({ year: `${y}`, Eingezahlt: MONTHLY * 12 * y, Wert: Math.round(value) });
      }
    }
    return out;
  }, [annualReturn, years]);

  const end = data[data.length - 1];
  const gain = end ? end.Wert - end.Eingezahlt : 0;

  return (
    <div className="plan-proj">
      <div className="pp-head">
        <div className="pp-title">Vorsimulation · {MONTHLY} €/Monat über {years} Jahre</div>
        <div className="pp-legend">
          <span><i style={{ background: "var(--accent)" }} /> Portfoliowert</span>
          <span><i style={{ background: "var(--faint)" }} /> Eingezahlt</span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={172}>
        <AreaChart data={data} margin={{ top: 6, right: 10, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id="ppVal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e9f0" vertical={false} />
          <XAxis dataKey="year" stroke="#93a1b5" fontSize={10.5} tickLine={false} unit="J" minTickGap={16} />
          <YAxis stroke="#93a1b5" fontSize={10.5} width={48} tickFormatter={eur} tickLine={false} />
          <Tooltip
            formatter={(v: number) => eur(v)}
            labelFormatter={(l) => `Jahr ${l}`}
            contentStyle={tooltipStyle}
          />
          <Area type="monotone" dataKey="Eingezahlt" stroke="var(--faint)" strokeWidth={1.5} fill="none" strokeDasharray="4 3" dot={false} />
          <Area type="monotone" dataKey="Wert" stroke="var(--accent)" strokeWidth={2.4} fill="url(#ppVal)" dot={false} />
        </AreaChart>
      </ResponsiveContainer>
      <div className="pp-foot">
        Nach {years} Jahren ≈ <b>{eur(end?.Wert ?? 0)}</b>
        <span className="pp-gain">+{eur(gain)} Wertzuwachs</span>
      </div>
    </div>
  );
}
