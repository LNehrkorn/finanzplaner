import { useEffect, useMemo, useState } from "react";
import {
  Area,
  ComposedChart,
  CartesianGrid,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { calcSimulation } from "../api";
import { Check, NumField, RangeField, Toggle } from "@/components/form-fields";
import { Collapsible, Stat } from "@/components/ui-elements";
import { fmt, pctOf, rowLabel } from "@/utils/format";
import { IconBank, IconCoins, IconTarget } from "@/components/icons";
import { clampDividend, clampReturn, nextId, useApp } from "@/app/provider";
import type { SimulationInput, SimulationResult } from "@/types";

export function SimulationTab() {
  const { simInput: input, setSimInput, bounds, error: appError } = useApp();
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!input) return;
    let cancelled = false;
    calcSimulation(input)
      .then((r) => !cancelled && (setResult(r), setError(null)))
      .catch((e) => !cancelled && setError(String(e)));
    return () => {
      cancelled = true;
    };
  }, [input]);

  const set = <K extends keyof SimulationInput>(key: K, val: SimulationInput[K]) =>
    setSimInput((prev) => (prev ? { ...prev, [key]: val } : prev));

  if (appError || error)
    return (
      <div className="err">
        Fehler: {appError ?? error}
        <br />
        Läuft das Backend auf Port 8081? (<code>start.bat</code> oder <code>cd backend &amp;&amp; gradlew bootRun</code>)
      </div>
    );
  if (!input) return <div className="muted">Lade Defaults…</div>;

  const last = result?.rows[result.rows.length - 1];
  const showDiv = input.type === "dist";
  const showWithdraw = showDiv && (input.divThresh || input.reinv !== "full");
  const showTax = showDiv && input.taxEnabled;

  const effectiveTg = input.hasTg ? input.tgAmount : 0;
  const splitSum = input.etfAmount + effectiveTg;
  const splitWarn = input.hasTg && Math.abs(splitSum - input.savingsRate) > 1;

  const addStage = () => {
    const stages = input.stages;
    let nextYear = stages.length > 0 ? Math.max(...stages.map((s) => s.year)) + 5 : 5;
    nextYear = Math.min(nextYear, 49);
    const lastStage = stages[stages.length - 1];
    set("stages", [
      ...stages,
      {
        id: nextId(),
        year: nextYear,
        etfAmount: lastStage ? lastStage.etfAmount : input.etfAmount,
        tgAmount: lastStage ? lastStage.tgAmount : input.tgAmount,
      },
    ].sort((a, b) => a.year - b.year));
  };

  const updateStage = (id: number, key: "year" | "etfAmount" | "tgAmount", val: number) => {
    const stages = input.stages
      .map((s) => (s.id === id ? { ...s, [key]: key === "year" ? Math.min(Math.max(val, 1), 49) : Math.max(val, 0) } : s))
      .sort((a, b) => a.year - b.year);
    set("stages", stages);
  };

  return (
    <div>
      <div className="page-head">
        <h2>Simulation</h2>
        <p>Vermögensentwicklung mit ETF- &amp; Tagesgeld-Sparraten</p>
      </div>

      <div className="layout">
        <aside className="sidebar">
          <section className="panel">
            <div className="sec-title">Einkommen &amp; Sparrate</div>
            <NumField
              label="Netto-Gehalt"
              value={input.netSalary}
              onChange={(v) => set("netSalary", v)}
              suffix="€ / Monat"
              step={100}
            />
            <NumField
              label="Monatliche Sparrate"
              value={input.savingsRate}
              onChange={(v) => set("savingsRate", v)}
              suffix="€ / Monat"
              step={50}
              hint={input.netSalary > 0 ? `= ${pctOf(input.savingsRate, input.netSalary)} deines Nettogehalts` : undefined}
            />
            <RangeField
              label="Anlagehorizont"
              value={input.years}
              onChange={(v) => set("years", v)}
              min={1}
              max={50}
              display={`${input.years} Jahre`}
            />
            {result && result.stepMonths < 12 && (
              <div className="hint">
                Chart in {result.stepMonths === 1 ? "Monats" : "Quartals"}-Schritten
              </div>
            )}
          </section>

          <section className="panel">
            <div className="sec-title">Aufteilung</div>
            <NumField
              label="ETF-Sparrate"
              value={input.etfAmount}
              onChange={(v) => set("etfAmount", v)}
              suffix="€ / Monat"
              step={50}
              hint={input.savingsRate > 0 ? `${pctOf(input.etfAmount, input.savingsRate)} der Sparrate` : undefined}
            />
            <div className="field">
              <Check label="Tagesgeld besparen" checked={input.hasTg} onChange={(v) => set("hasTg", v)} />
            </div>
            {input.hasTg && (
              <>
                <NumField
                  label="Tagesgeld-Sparrate"
                  value={input.tgAmount}
                  onChange={(v) => set("tgAmount", v)}
                  suffix="€ / Monat"
                  step={50}
                  hint={input.savingsRate > 0 ? `${pctOf(input.tgAmount, input.savingsRate)} der Sparrate` : undefined}
                />
                {splitWarn && <div className="hint warn">Summe weicht von der Sparrate ab</div>}
                <div className="field" style={{ marginTop: 8 }}>
                  <Check
                    label="Tagesgeld-Ziel aktivieren"
                    checked={input.hasCap}
                    onChange={(v) => {
                      setSimInput((prev) =>
                        prev
                          ? { ...prev, hasCap: v, tgCap: v && prev.netSalary > 0 ? 3 * prev.netSalary : prev.tgCap }
                          : prev
                      );
                    }}
                  />
                </div>
                {input.hasCap && (
                  <div className="subbox">
                    <NumField
                      label="Tagesgeld-Ziel (Notgroschen)"
                      value={input.tgCap}
                      onChange={(v) => set("tgCap", v)}
                      suffix="€"
                      step={500}
                      hint={
                        input.netSalary > 0 && input.tgCap > 0
                          ? `= ${(input.tgCap / input.netSalary).toFixed(1)} Monatsgehälter`
                          : undefined
                      }
                    />
                    <div className="tg" style={{ marginBottom: 12 }}>
                      {[1, 3, 6, 12].map((n) => (
                        <button
                          key={n}
                          type="button"
                          className={input.netSalary > 0 && Math.abs(input.tgCap - n * input.netSalary) < 0.5 ? "on" : ""}
                          onClick={() => input.netSalary > 0 && set("tgCap", n * input.netSalary)}
                        >
                          {n} M
                        </button>
                      ))}
                    </div>
                    <div className="field">
                      <label>Wenn Ziel erreicht:</label>
                      <Toggle
                        options={[
                          { value: "etf", label: "In ETFs umleiten" },
                          { value: "stop", label: "Entfällt" },
                        ]}
                        value={input.afterCap}
                        onChange={(v) => set("afterCap", v)}
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </section>

          <section className="panel">
            <div className="sec-title">Etappen-Sparraten</div>
            {input.stages.length === 0 ? (
              <div className="stages-empty">Keine Etappen — Basisrate gilt für gesamten Zeitraum.</div>
            ) : (
              input.stages.map((st, i) => {
                const prevEtf = i === 0 ? input.etfAmount : input.stages[i - 1].etfAmount;
                const prevTg = i === 0 ? input.tgAmount : input.stages[i - 1].tgAmount;
                const prevTotal = prevEtf + (input.hasTg ? prevTg : 0);
                const newTotal = st.etfAmount + (input.hasTg ? st.tgAmount : 0);
                const diff = newTotal - prevTotal;
                return (
                  <div className="stage-row" key={st.id}>
                    <div className="stage-head">
                      <span className="stage-lbl">Ab Jahr</span>
                      <div className="input-wrap" style={{ width: 80 }}>
                        <input
                          type="number"
                          value={st.year}
                          min={1}
                          max={49}
                          onChange={(e) => updateStage(st.id, "year", Number(e.target.value) || 1)}
                        />
                      </div>
                      <button
                        className="icon-btn"
                        style={{ marginLeft: "auto" }}
                        title="Etappe löschen"
                        onClick={() => set("stages", input.stages.filter((s) => s.id !== st.id))}
                      >
                        ✕
                      </button>
                    </div>
                    <div className="stage-amounts">
                      <NumField
                        label="ETF"
                        value={st.etfAmount}
                        onChange={(v) => updateStage(st.id, "etfAmount", v)}
                        suffix="€/Mo."
                        step={50}
                      />
                      {input.hasTg && (
                        <NumField
                          label="Tagesgeld"
                          value={st.tgAmount}
                          onChange={(v) => updateStage(st.id, "tgAmount", v)}
                          suffix="€/Mo."
                          step={50}
                        />
                      )}
                    </div>
                    <div className="hint">
                      Gesamt: {fmt(newTotal)} / Monat{" "}
                      {diff !== 0 && (
                        <span style={{ color: diff > 0 ? "var(--green)" : "var(--red)" }}>
                          ({diff > 0 ? "+" : ""}
                          {fmt(diff)})
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <button className="btn ghost-accent" onClick={addStage}>
              + Etappe hinzufügen
            </button>
          </section>

          <section className="panel">
            <div className="sec-title">ETF-Einstellungen</div>
            <div className="field">
              <label>Anlagetyp</label>
              <Toggle
                options={[
                  { value: "thes", label: "Thesaurierend" },
                  { value: "dist", label: "Ausschüttend" },
                ]}
                value={input.type}
                onChange={(v) => set("type", v)}
              />
            </div>
            <RangeField
              label="Erwartete Jahresrendite"
              value={input.etfReturn}
              onChange={(v) => set("etfReturn", clampReturn(v, bounds))}
              min={bounds?.minReturn ?? 3}
              max={bounds?.maxReturn ?? 10}
              step={0.5}
              display={`${input.etfReturn.toLocaleString("de-DE")} % p.a.`}
            />
            {bounds && (
              <div className="hint">
                Begrenzt auf {bounds.minReturn.toLocaleString("de-DE")}–{bounds.maxReturn.toLocaleString("de-DE")} % —
                den im ETF-Universum abbildbaren Bereich.
              </div>
            )}

            {input.type === "dist" && (
              <div className="subbox" style={{ marginTop: 10 }}>
                <RangeField
                  label="Dividendenrendite"
                  value={input.divYield}
                  onChange={(v) => set("divYield", clampDividend(v, bounds))}
                  min={0}
                  max={bounds?.maxDividend ?? 5}
                  step={0.1}
                  display={`${input.divYield.toLocaleString("de-DE")} % p.a.`}
                />
                {bounds && (
                  <div className="hint" style={{ marginBottom: 10 }}>
                    Max. {bounds.maxDividend.toLocaleString("de-DE")} % — höchste Ausschüttung im ETF-Universum.
                  </div>
                )}
                <div className="field">
                  <label>Ausschüttungen</label>
                  <Toggle
                    options={[
                      { value: "full", label: "Reinvestieren" },
                      { value: "partial", label: "Teilweise" },
                      { value: "none", label: "Entnehmen" },
                    ]}
                    value={input.reinv}
                    onChange={(v) => set("reinv", v)}
                  />
                </div>
                {input.reinv === "partial" && (
                  <RangeField
                    label="Reinvestierungsquote"
                    value={input.reinvRatio}
                    onChange={(v) => set("reinvRatio", v)}
                    min={1}
                    max={99}
                    display={`${input.reinvRatio} %`}
                  />
                )}

                <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid rgba(var(--accent-rgb),0.18)" }}>
                  <Check
                    label="Entnahme-Schwelle aktivieren"
                    checked={input.divThresh}
                    onChange={(v) => set("divThresh", v)}
                  />
                  {input.divThresh && (
                    <div style={{ marginTop: 10 }}>
                      <Toggle
                        options={[
                          { value: "full", label: "Ab Betrag entnehmen" },
                          { value: "sparrate", label: "Bis Sparrate reinv." },
                        ]}
                        value={input.divThreshMode}
                        onChange={(v) => set("divThreshMode", v)}
                      />
                      {input.divThreshMode === "full" ? (
                        <div style={{ marginTop: 10 }}>
                          <NumField
                            label="Dividende, ab der vollständig entnommen wird"
                            value={input.divThreshAmt}
                            onChange={(v) => set("divThreshAmt", v)}
                            suffix="€ / Monat"
                            step={50}
                          />
                        </div>
                      ) : (
                        <div className="hint" style={{ marginTop: 8 }}>
                          Sobald monatl. Dividenden ≥ Sparrate: nur bis zur Sparrate reinvestieren, Rest entnehmen.
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid rgba(var(--accent-rgb),0.18)" }}>
                  <Check
                    label="Kapitalertragssteuer (26,375 %) einberechnen"
                    checked={input.taxEnabled}
                    onChange={(v) => set("taxEnabled", v)}
                  />
                  {input.taxEnabled && (
                    <div style={{ marginTop: 8 }}>
                      <Check
                        label="Sparer-Pauschbetrag anrechnen"
                        checked={input.usePauschbetrag}
                        onChange={(v) => set("usePauschbetrag", v)}
                      />
                      {input.usePauschbetrag && (
                        <div style={{ marginTop: 8 }}>
                          <Toggle
                            options={[
                              { value: "1000", label: "1.000 € (Single)" },
                              { value: "2000", label: "2.000 € (Paar)" },
                            ]}
                            value={String(input.pauschbetrag) as "1000" | "2000"}
                            onChange={(v) => set("pauschbetrag", Number(v))}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>

          <Collapsible title="Tagesgeld-Zinssatz">
            <NumField
              label="Zinssatz Tagesgeld"
              value={input.tgRate}
              onChange={(v) => set("tgRate", v)}
              suffix="% p.a."
              step={0.1}
              min={0}
              max={15}
            />
          </Collapsible>

          <Collapsible title="Ziel-Vermögen">
            <Check
              label="Ziel-Vermögen aktivieren"
              checked={input.hasTargetWealth}
              onChange={(v) => set("hasTargetWealth", v)}
            />
            {input.hasTargetWealth && (
              <div className="subbox" style={{ marginTop: 10 }}>
                <NumField
                  label="Ziel-Gesamtvermögen"
                  value={input.targetWealth}
                  onChange={(v) => set("targetWealth", v)}
                  suffix="€"
                  step={10000}
                  hint={
                    result?.targetWealthMonth != null
                      ? `Erreicht in Jahr ${Math.floor(result.targetWealthMonth / 12)}, Monat ${result.targetWealthMonth % 12 || 12}`
                      : result
                        ? "Nicht erreichbar innerhalb von 100 Jahren"
                        : undefined
                  }
                />
              </div>
            )}
          </Collapsible>
        </aside>

        <main style={{ minWidth: 0 }}>
          <div className="stats">
            <Stat label="Endvermögen" value={last ? fmt(last.tot) : "—"} tone="accent" />
            <Stat label="Eingezahltes Kapital" value={last ? fmt(last.inv) : "—"} tone="muted" />
            <Stat label="Gesamtgewinn" value={last ? fmt(last.tot - last.inv) : "—"} tone="green" />
            {showDiv ? (
              <Stat label="Ausschüttungen gesamt (brutto)" value={last ? fmt(last.div) : "—"} tone="gold" />
            ) : (
              <Stat
                label="Rendite-Faktor"
                value={last && last.inv > 0 ? (last.tot / last.inv).toFixed(2) + "×" : "—"}
                tone="gold"
              />
            )}
            {showDiv && (
              <Stat
                label={showTax ? "Monatl. Dividende netto (Ende)" : "Monatl. Dividende (Ende)"}
                value={last ? fmt(showTax ? last.lastMonthlyDivNet : last.lastMonthlyDiv) + " / Mo." : "—"}
                tone="green"
              />
            )}
            {showWithdraw && <Stat label="Entnom. Dividenden ges." value={last ? fmt(last.withdrawn) : "—"} tone="gold" />}
            {showTax && <Stat label="Gezahlte Steuern ges." value={last ? fmt(last.taxPaid) : "—"} tone="red" />}
          </div>

          {result && <Milestones input={input} result={result} onJump={(y) => set("years", Math.min(Math.max(y, 1), 50))} />}

          {result && <WealthChart input={input} result={result} />}
          {result && <BreakdownChart input={input} result={result} />}

          <p className="disclaimer">
            * Historische Renditen sind keine Garantie für zukünftige Ergebnisse. Alle Berechnungen sind vereinfachte
            Schätzungen.
          </p>
        </main>
      </div>
    </div>
  );
}

// ── Meilensteine ─────────────────────────────────────────────────────────────

function Milestones({
  input,
  result,
  onJump,
}: {
  input: SimulationInput;
  result: SimulationResult;
  onJump: (years: number) => void;
}) {
  const cards: { icon: React.ReactNode; label: string; month: number | null; color: string; jump?: boolean }[] = [];

  if (input.hasTg && input.hasCap)
    cards.push({
      icon: <IconBank size={17} />,
      label: `Tagesgeld-Ziel (${fmt(input.tgCap)}) erreicht`,
      month: result.tgCapMonth,
      color: "var(--teal)",
    });

  if (input.type === "dist" && input.divThresh) {
    const goalAmt = input.divThreshMode === "sparrate" ? input.savingsRate : input.divThreshAmt;
    cards.push({
      icon: <IconCoins size={17} />,
      label:
        input.divThreshMode === "sparrate"
          ? `Dividenden = Sparrate (${fmt(goalAmt)}/Mo.) — finanz. Unabhängigkeit`
          : `Dividenden-Ziel (${fmt(goalAmt)}/Mo.) erreicht`,
      month: result.divGoalMonth,
      color: "var(--accent)",
    });
  }

  if (input.hasTargetWealth)
    cards.push({
      icon: <IconTarget size={17} />,
      label: `Ziel-Vermögen (${fmt(input.targetWealth)}) erreicht`,
      month: result.targetWealthMonth,
      color: "var(--gold)",
      jump: true,
    });

  if (cards.length === 0) return null;

  return (
    <div className="milestones">
      <div className="milestones-label">Meilensteine</div>
      <div className="milestone-cards">
        {cards.map((c, i) => {
          const yr = c.month !== null ? Math.floor(c.month / 12) : null;
          const mo = c.month !== null ? c.month % 12 || 12 : null;
          return (
            <div className="mcard" key={i} style={{ border: `1px solid ${c.month !== null ? c.color + "44" : "var(--line)"}` }}>
              <div className="mi" style={{ background: c.color + "1c", color: c.color }}>{c.icon}</div>
              <div>
                <div className="mlbl">{c.label}</div>
                {c.month === null ? (
                  <div className="myr">
                    <span>Nicht erreicht (&gt;100 Jahre)</span>
                  </div>
                ) : (
                  <div className="myr">
                    <strong style={{ color: c.color }}>Jahr {yr}</strong>
                    <span>Monat {mo}</span>
                    {c.jump && yr !== null && yr !== input.years && (
                      <button
                        className="mjump"
                        style={{ border: `1px solid ${c.color}66`, color: c.color }}
                        onClick={() => onJump(Math.min(yr + 5, 50))}
                      >
                        Im Chart zeigen
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Charts ───────────────────────────────────────────────────────────────────

const tooltipStyle = {
  background: "#ffffff",
  border: "1px solid var(--line)",
  borderRadius: 10,
  fontSize: 12.5,
  boxShadow: "0 8px 24px rgba(21,36,59,0.12)",
};

function useChartData(result: SimulationResult) {
  return useMemo(
    () =>
      result.rows.map((r) => ({
        label: rowLabel(r.month, result.stepMonths),
        month: r.month,
        tot: Math.round(r.tot),
        inv: Math.round(r.inv),
        etf: Math.round(r.etf),
        tg: Math.round(r.tg),
      })),
    [result]
  );
}

function yTick(v: number): string {
  return v >= 1e6 ? (v / 1e6).toFixed(1) + " Mio" : (v / 1000).toFixed(0) + "K";
}

function WealthChart({ input, result }: { input: SimulationInput; result: SimulationResult }) {
  const data = useChartData(result);
  return (
    <div className="chart-card">
      <div className="chart-lbl">Vermögensentwicklung</div>
      <ResponsiveContainer width="100%" height={330}>
        <ComposedChart data={data} margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id="gTot" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.32} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e9f0" />
          <XAxis dataKey="label" stroke="#93a1b5" fontSize={11} minTickGap={28} />
          <YAxis stroke="#93a1b5" fontSize={11} tickFormatter={yTick} width={52} />
          <Tooltip formatter={(v: number) => fmt(v)} contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Area
            name="Gesamtvermögen"
            type="monotone"
            dataKey="tot"
            stroke="var(--accent)"
            strokeWidth={2.4}
            fill="url(#gTot)"
            dot={false}
            animationDuration={500}
          />
          <Line
            name="Eingezahltes Kapital"
            type="monotone"
            dataKey="inv"
            stroke="#8b99ab"
            strokeWidth={1.5}
            strokeDasharray="5 4"
            dot={false}
            animationDuration={500}
          />
          {input.hasTargetWealth && (
            <ReferenceLine
              y={input.targetWealth}
              stroke="var(--gold)"
              strokeDasharray="4 3"
              label={{ value: `Ziel ${fmt(input.targetWealth)}`, fill: "var(--gold)", fontSize: 11, position: "insideTopRight" }}
            />
          )}
          {input.stages.map((st) => (
            <ReferenceLine
              key={st.id}
              x={`Jahr ${st.year}`}
              stroke="rgba(192,138,30,0.45)"
              strokeDasharray="5 4"
              label={{ value: `J${st.year}`, fill: "rgba(192,138,30,0.85)", fontSize: 10, position: "insideTop" }}
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

function BreakdownChart({ input, result }: { input: SimulationInput; result: SimulationResult }) {
  const data = useChartData(result);
  const divGoalEtfNeed =
    input.type === "dist" && input.divThresh && input.divYield > 0
      ? (input.divThreshMode === "sparrate" ? input.savingsRate : input.divThreshAmt) / (input.divYield / 100 / 12)
      : null;

  return (
    <div className="chart-card">
      <div className="chart-lbl">Aufteilung: ETF-Portfolio vs. Tagesgeld</div>
      <ResponsiveContainer width="100%" height={260}>
        <ComposedChart data={data} margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id="gEtf2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.45} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.04} />
            </linearGradient>
            <linearGradient id="gTg2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#0284c7" stopOpacity={0.03} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e9f0" />
          <XAxis dataKey="label" stroke="#93a1b5" fontSize={11} minTickGap={28} />
          <YAxis stroke="#93a1b5" fontSize={11} tickFormatter={yTick} width={52} />
          <Tooltip formatter={(v: number) => fmt(v)} contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Area
            name="ETF-Portfolio"
            type="monotone"
            dataKey="etf"
            stroke="var(--accent)"
            strokeWidth={2}
            fill="url(#gEtf2)"
            dot={false}
            animationDuration={500}
          />
          {input.hasTg && (
            <Area
              name="Tagesgeld"
              type="monotone"
              dataKey="tg"
              stroke="#0284c7"
              strokeWidth={2}
              fill="url(#gTg2)"
              dot={false}
              animationDuration={500}
            />
          )}
          {input.hasTg && input.hasCap && (
            <ReferenceLine
              y={input.tgCap}
              stroke="#0284c788"
              strokeDasharray="4 3"
              label={{ value: `TG-Ziel ${fmt(input.tgCap)}`, fill: "#0284c7", fontSize: 11, position: "insideTopRight" }}
            />
          )}
          {divGoalEtfNeed !== null && (
            <ReferenceLine
              y={divGoalEtfNeed}
              stroke="rgba(var(--accent-rgb),0.55)"
              strokeDasharray="4 3"
              label={{
                value: input.divThreshMode === "sparrate" ? "ETF-Wert für Div. = Sparrate" : "ETF-Wert für Div.-Ziel",
                fill: "var(--accent)",
                fontSize: 11,
                position: "insideBottomRight",
              }}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
