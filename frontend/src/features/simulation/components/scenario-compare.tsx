import { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { calcSimulation } from "../api";
import { NumField } from "@/components/form-fields";
import { fmt } from "@/utils/format";
import { nextId } from "@/app/provider";
import type { SimulationInput, SimulationResult } from "@/types";

/** Ein Szenario überschreibt nur die wirkungsstärksten Hebel der Basis-Eingabe. */
interface Scenario {
  id: number;
  name: string;
  etfAmount: number;   // monatliche ETF-Sparrate (der eigentliche Anlagebetrag)
  etfReturn: number;
  years: number;
}

const SCEN_COLORS = ["var(--teal)", "var(--gold)", "#7c3aed"];
const BASE_COLOR = "var(--accent)";

function yTick(v: number): string {
  return v >= 1e6 ? (v / 1e6).toFixed(1) + " Mio" : (v / 1000).toFixed(0) + "K";
}

/** Jahres-Endwerte (month % 12 === 0) eines Ergebnisses, optional kaufkraftbereinigt. */
function totByYear(result: SimulationResult, realView: boolean): Map<number, number> {
  const m = new Map<number, number>();
  for (const r of result.rows) {
    if (r.month % 12 !== 0) continue;
    m.set(Math.round(r.month / 12), Math.round(r.tot * (realView ? r.realFactor : 1)));
  }
  return m;
}

export function ScenarioCompare({ base, realView }: { base: SimulationInput; realView: boolean }) {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [baseResult, setBaseResult] = useState<SimulationResult | null>(null);
  const [results, setResults] = useState<Record<number, SimulationResult>>({});

  // Basis-Lauf (ohne Monte-Carlo — der Vergleich zeigt nur die Erwartungslinien)
  useEffect(() => {
    let cancelled = false;
    calcSimulation({ ...base, montecarlo: false }).then((r) => !cancelled && setBaseResult(r)).catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [base]);

  // Szenario-Läufe (parallel)
  const scenarioKey = JSON.stringify(scenarios.map((s) => [s.id, s.etfAmount, s.etfReturn, s.years]));
  useEffect(() => {
    let cancelled = false;
    Promise.all(
      scenarios.map((s) =>
        calcSimulation({ ...base, montecarlo: false, etfAmount: s.etfAmount, etfReturn: s.etfReturn, years: s.years }).then(
          (r) => [s.id, r] as const
        )
      )
    )
      .then((pairs) => !cancelled && setResults(Object.fromEntries(pairs)))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenarioKey, base]);

  const addScenario = () => {
    if (scenarios.length >= 3) return;
    const presets = [
      { name: "Höhere Sparrate", etfAmount: Math.round(base.etfAmount * 1.5), etfReturn: base.etfReturn, years: base.years },
      { name: "Reduktion auf 80 %", etfAmount: Math.round(base.etfAmount * 0.8), etfReturn: base.etfReturn, years: base.years },
      { name: "Vorsichtige Rendite", etfAmount: base.etfAmount, etfReturn: Math.max(1, base.etfReturn - 2), years: base.years },
    ];
    const p = presets[scenarios.length % presets.length];
    setScenarios((prev) => [...prev, { id: nextId(), ...p }]);
  };
  const updateScenario = (id: number, patch: Partial<Scenario>) =>
    setScenarios((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const removeScenario = (id: number) => setScenarios((prev) => prev.filter((s) => s.id !== id));

  const data = useMemo(() => {
    if (!baseResult) return [];
    const baseY = totByYear(baseResult, realView);
    const scenY = scenarios.map((s) => (results[s.id] ? totByYear(results[s.id], realView) : new Map<number, number>()));
    const maxYears = Math.max(base.years, ...scenarios.map((s) => s.years));
    const rows: Record<string, number | null>[] = [];
    for (let y = 0; y <= maxYears; y++) {
      const row: Record<string, number | null> = { year: y, base: baseY.get(y) ?? null };
      scenarios.forEach((s, i) => (row[`s${s.id}`] = scenY[i].get(y) ?? null));
      rows.push(row);
    }
    return rows;
  }, [baseResult, results, scenarios, realView, base.years]);

  return (
    <div className="scenario">
      <p className="hint" style={{ marginTop: 0, marginBottom: 12 }}>
        Lege bis zu drei Varianten neben deine Basis und vergleiche die Vermögenskurven direkt. Jede Variante übernimmt
        deine restlichen Einstellungen und ändert nur ETF-Sparrate, Rendite und Anlagehorizont.
      </p>

      {scenarios.map((s, i) => (
        <div className="scenario-row" key={s.id}>
          <span className="scenario-dot" style={{ background: SCEN_COLORS[i] }} aria-hidden />
          <input
            className="scenario-name"
            value={s.name}
            placeholder="Szenario"
            onChange={(e) => updateScenario(s.id, { name: e.target.value })}
          />
          <div className="scenario-fields">
            <NumField label="ETF-Rate" value={s.etfAmount} onChange={(v) => updateScenario(s.id, { etfAmount: Math.max(0, v) })} suffix="€" step={50} />
            <NumField label="Rendite" value={s.etfReturn} onChange={(v) => updateScenario(s.id, { etfReturn: Math.max(0, v) })} suffix="%" step={0.5} />
            <NumField label="Jahre" value={s.years} onChange={(v) => updateScenario(s.id, { years: Math.min(Math.max(1, v), 50) })} step={1} />
          </div>
          <button className="icon-btn" title="Szenario entfernen" onClick={() => removeScenario(s.id)}>✕</button>
        </div>
      ))}

      {scenarios.length < 3 && (
        <button className="btn ghost-accent" onClick={addScenario}>
          + Szenario hinzufügen
        </button>
      )}

      {scenarios.length > 0 && data.length > 0 && (
        <div className="chart-card" style={{ marginTop: 16 }}>
          <div className="chart-lbl">
            Vermögensvergleich
            <span className="chart-mode">{realView ? "heutige Kaufkraft" : "nominal"}</span>
          </div>
          <ResponsiveContainer width="100%" height={360}>
            <LineChart data={data} margin={{ top: 8, right: 18, left: 6, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e9f0" />
              <XAxis dataKey="year" stroke="#93a1b5" fontSize={11} minTickGap={24} tickFormatter={(y) => `J${y}`} />
              <YAxis stroke="#93a1b5" fontSize={11} tickFormatter={yTick} width={56} />
              <Tooltip
                formatter={(v: number) => fmt(v)}
                labelFormatter={(y) => `Jahr ${y}`}
                contentStyle={{
                  background: "var(--surface)",
                  border: "1px solid var(--line)",
                  borderRadius: 10,
                  fontSize: 12.5,
                  boxShadow: "var(--shadow-lg)",
                }}
                labelStyle={{ color: "var(--muted)", marginBottom: 4 }}
                itemStyle={{ color: "var(--text)" }}
              />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
              <Line name="Basis" type="monotone" dataKey="base" stroke={BASE_COLOR} strokeWidth={2.5} dot={false} connectNulls animationDuration={500} />
              {scenarios.map((s, i) => (
                <Line
                  key={s.id}
                  name={s.name || `Szenario ${i + 1}`}
                  type="monotone"
                  dataKey={`s${s.id}`}
                  stroke={SCEN_COLORS[i]}
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                  animationDuration={500}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
