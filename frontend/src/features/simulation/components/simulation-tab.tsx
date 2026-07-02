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
import { ScenarioCompare } from "./scenario-compare";
import { Check, NumField, RangeField, Toggle } from "@/components/form-fields";
import { Collapsible, Stat } from "@/components/ui-elements";
import { fmt, pctOf, rowLabel } from "@/utils/format";
import {
  IconArrowRight,
  IconBank,
  IconCar,
  IconCoins,
  IconHome,
  IconLink,
  IconRocket,
  IconTarget,
  IconTransfer,
  IconWallet,
} from "@/components/icons";
import { clampDividend, clampReturn, nextId, useApp } from "@/app/provider";
import type {
  EmployeeStockPlan,
  Goal,
  GoalIcon,
  GoalType,
  GrantFrequency,
  GrantType,
  SimulationInput,
  SimulationResult,
  SpecialFlow,
  SpecialFlowIcon,
} from "@/types";

const BIZ_COLOR = "#7c3aed";
const STOCK_COLOR = "#d97706";

const DEFAULT_STOCK_PLAN: EmployeeStockPlan = {
  grantType: "fixedAmount",
  grantValue: 5000,
  grantFrequency: "yearly",
  vestingMonths: 0,
  sellIntervalMonths: 12,
  sellPercentPerEvent: 50,
  allocPortfolioPct: 100,
  allocTagesgeldPct: 0,
  allocPayoutPct: 0,
  employerMatchEnabled: false,
  employerMatchPercent: 50,
  employerMatchCapAnnual: null,
  expReturn: 7,
};

const GOAL_ICONS: Record<GoalIcon, (p: { size?: number }) => React.ReactNode> = {
  haus: IconHome,
  auto: IconCar,
  business: IconRocket,
  target: IconTarget,
  custom: IconTarget,
};

export function SimulationTab() {
  const { simInput: input, setSimInput, setSimSnapshot, bounds, error: appError, linkSource, setLinkSource, setTab } = useApp();
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Default = heutige Kaufkraft (real) gemaess Transparenz-Anspruch.
  const [realView, setRealView] = useState(true);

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

  // Abgeleitete Werte in den Store spiegeln, damit der Rentenlücke-Tab sie übernehmen kann.
  useEffect(() => {
    if (!input || !result) return;
    const lastRow = result.rows[result.rows.length - 1];
    if (!lastRow) return;
    setSimSnapshot({
      endCapital: lastRow.tot,
      yearsToRetirement: input.years,
      inflationRate: input.inflationRate,
      realView,
    });
  }, [input, result, realView, setSimSnapshot]);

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
  // Abzinsungsfaktor der letzten Zeile fuer die Kennzahlen (1 in Nominal-Ansicht).
  const rf = realView && last ? last.realFactor : 1;
  const showDiv = input.type === "dist";
  const showWithdraw = showDiv && (input.divThresh || input.reinv !== "full");
  const showTax = showDiv && input.taxEnabled;
  const showTaxPaid = input.taxEnabled && (showDiv || input.vorabpauschale);

  const effectiveTg = input.hasTg ? input.tgAmount : 0;
  const splitSum = input.etfAmount + effectiveTg;
  const splitWarn = input.hasTg && Math.abs(splitSum - input.savingsRate) > 1;
  const splitTotal = input.etfAmount + effectiveTg;
  const etfPct = splitTotal > 0 ? (input.etfAmount / splitTotal) * 100 : 100;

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

  const goals = input.goals ?? [];
  const addGoal = (g: Omit<Goal, "id">) => set("goals", [...goals, { ...g, id: nextId() }]);
  const updateGoal = (id: number, patch: Partial<Goal>) =>
    set("goals", goals.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  const removeGoal = (id: number) => set("goals", goals.filter((g) => g.id !== id));

  const flows = input.specialFlows ?? [];
  const addFlow = (f: Omit<SpecialFlow, "id">) => set("specialFlows", [...flows, { ...f, id: nextId() }]);
  const updateFlow = (id: number, patch: Partial<SpecialFlow>) =>
    set("specialFlows", flows.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  const removeFlow = (id: number) => set("specialFlows", flows.filter((f) => f.id !== id));

  return (
    <div>
      <div className="page-head">
        <h2>Simulation</h2>
        <p>Vermögensentwicklung mit ETF- &amp; Tagesgeld-Sparraten</p>
      </div>

      {linkSource !== "none" && (
        <div className="link-banner">
          <span className="lb-ic"><IconLink size={16} /></span>
          <div className="lb-text">
            Verknüpft mit <strong>{linkSource === "career" ? "Karriere" : "Cashflow"}</strong> — Sparrate
            {linkSource === "career" ? ", Etappen & Gründungen werden" : " wird"} live übernommen.
          </div>
          <button className="lb-jump" onClick={() => setTab(linkSource === "career" ? "career" : "cashflow")}>
            Quelle öffnen
          </button>
          <button className="lb-unlink" onClick={() => setLinkSource("none")}>
            Trennen
          </button>
        </div>
      )}

      {/* ── Kompakte Steuerleiste: Eingaben (tippbar) + Ansichts-Schalter, Grafik direkt darunter ── */}
      <section className="panel sim-bar">
        <div className="sb-fields">
          <NumField
            label="Sparrate"
            value={input.savingsRate}
            onChange={(v) => set("savingsRate", v)}
            suffix="€/Mon."
            step={50}
            hint={input.netSalary > 0 ? `${pctOf(input.savingsRate, input.netSalary)} vom Netto` : undefined}
          />
          <NumField
            label="Anlagehorizont"
            value={input.years}
            onChange={(v) => set("years", Math.min(Math.max(1, Math.round(v)), 50))}
            suffix="Jahre"
            step={1}
            min={1}
            max={50}
          />
          <NumField
            label="Rendite p.a."
            value={input.etfReturn}
            onChange={(v) => set("etfReturn", clampReturn(v, bounds))}
            suffix="%"
            step={0.5}
            min={bounds?.minReturn ?? 3}
            max={bounds?.maxReturn ?? 10}
          />
        </div>
        <div className="sb-toggles">
          <div className="sb-tg">
            <span className="sb-tg-lbl">Ansicht</span>
            <Toggle
              options={[
                { value: "real", label: "Kaufkraft" },
                { value: "nominal", label: "Nominal" },
              ]}
              value={realView ? "real" : "nominal"}
              onChange={(v) => setRealView(v === "real")}
            />
          </div>
          <div className="sb-tg">
            <span className="sb-tg-lbl">Anlagetyp</span>
            <Toggle
              options={[
                { value: "thes", label: "Thesaurierend" },
                { value: "dist", label: "Ausschüttend" },
              ]}
              value={input.type}
              onChange={(v) => set("type", v)}
            />
          </div>
          <div className="sb-tg">
            <span className="sb-tg-lbl">Schwankung</span>
            <Toggle
              options={[
                { value: "on", label: "An" },
                { value: "off", label: "Aus" },
              ]}
              value={input.montecarlo ? "on" : "off"}
              onChange={(v) => set("montecarlo", v === "on")}
            />
          </div>
        </div>
      </section>

      {/* ── Großer Graph: direkt sichtbar ── */}
      {result && <PortfolioChart input={input} result={result} realView={realView} />}

      {/* ── Kennzahlen ── */}
      <div className="stats">
        <Stat label={realView ? "Endvermögen (heutige Kaufkraft)" : "Endvermögen"} value={last ? fmt(last.tot * rf) : "—"} tone="accent" />
        <Stat label="Eingezahltes Kapital" value={last ? fmt(last.inv * rf) : "—"} tone="muted" />
        <Stat label="Gesamtgewinn" value={last ? fmt((last.tot - last.inv) * rf) : "—"} tone="green" />
        {last && last.biz > 0 && (
          <Stat label="davon Unternehmen (Gründungen)" value={fmt(last.biz * rf)} tone="gold" />
        )}
        {last && last.stock > 0 && (
          <Stat label="davon Mitarbeiteraktien" value={fmt(last.stock * rf)} tone="gold" />
        )}
        {showDiv ? (
          <Stat label="Ausschüttungen gesamt (brutto)" value={last ? fmt(last.div * rf) : "—"} tone="gold" />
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
            value={last ? fmt((showTax ? last.lastMonthlyDivNet : last.lastMonthlyDiv) * rf) + " / Mo." : "—"}
            tone="green"
          />
        )}
        {showWithdraw && <Stat label="Entnom. Dividenden ges." value={last ? fmt(last.withdrawn * rf) : "—"} tone="gold" />}
        {showTaxPaid && <Stat label="Gezahlte Steuern ges." value={last ? fmt(last.taxPaid * rf) : "—"} tone="red" />}
      </div>

      {last && (input.startCapital > 0 || (input.goals?.length ?? 0) > 0 || (input.specialFlows?.length ?? 0) > 0) && (
        <p className="stats-note">
          Das <strong>Endvermögen</strong> ist dein Gesamtwert am Ende des Horizonts: ETF, Tagesgeld und Firmenwerte aus
          Gründungen zusammengerechnet. Käufe (z. B. Häuser) und Sonderausgaben sind bereits abgezogen, Startkapital und
          Zuflüsse (z. B. Erbe) enthalten.
        </p>
      )}

      {/* ── Detail-Einstellungen (zugeklappt, weiter unten) ── */}
      <div className="sim-details">
        <Collapsible title="Weitere Einstellungen">
          <div className="sim-extra">
            <NumField
              label="Netto-Gehalt"
              value={input.netSalary}
              onChange={(v) => set("netSalary", v)}
              suffix="€ / Monat"
              step={100}
            />
            <NumField
              label="Startkapital / Rücklagen"
              value={input.startCapital}
              onChange={(v) => set("startCapital", Math.max(0, v))}
              suffix="€"
              step={1000}
              hint="Bereits vorhandenes Vermögen zu Beginn"
            />
            <div className="sim-ctrl">
              {input.hasTg ? (
                <>
                  <span className="ctrl-label">Aufteilung</span>
                  <div className="split-inputs">
                    <NumField label="ETF" value={input.etfAmount} onChange={(v) => set("etfAmount", v)} suffix="€" step={50} />
                    <NumField label="Tagesgeld" value={input.tgAmount} onChange={(v) => set("tgAmount", v)} suffix="€" step={50} />
                  </div>
                  <div className="split-bar" title={`ETF ${Math.round(etfPct)}% · Tagesgeld ${Math.round(100 - etfPct)}%`}>
                    <div className="seg-etf" style={{ width: `${etfPct}%` }} />
                    <div className="seg-tg" style={{ width: `${100 - etfPct}%` }} />
                  </div>
                </>
              ) : (
                <NumField
                  label="ETF-Sparrate"
                  value={input.etfAmount}
                  onChange={(v) => set("etfAmount", v)}
                  suffix="€ / Monat"
                  step={50}
                />
              )}
              <div style={{ marginTop: 10 }}>
                <Check label="Tagesgeld besparen" checked={input.hasTg} onChange={(v) => set("hasTg", v)} />
              </div>
              {splitWarn && <div className="hint warn">Summe weicht von der Sparrate ab</div>}
            </div>
            <NumField
              label="Inflation"
              value={input.inflationRate}
              onChange={(v) => set("inflationRate", v)}
              suffix="% p.a."
              step={0.1}
              min={0}
              max={15}
              hint={realView ? "Beträge auf heutige Kaufkraft abgezinst." : "Nominal — ohne Inflationsbereinigung."}
            />
            {input.montecarlo && (
              <div className="sim-ctrl">
                <span className="ctrl-label">Renditeschwankung (σ)</span>
                <RangeField
                  label="Renditeschwankung (σ)"
                  value={input.returnStdDev}
                  onChange={(v) => set("returnStdDev", v)}
                  min={5}
                  max={25}
                  step={1}
                  display={`± ${input.returnStdDev} % p.a.`}
                />
                <div className="hint">400 Simulationen mit zufälliger Jahresrendite — Band = 10.–90. Perzentil.</div>
              </div>
            )}
          </div>
        </Collapsible>

        {input.type === "dist" && (
          <Collapsible title="Dividenden &amp; Ausschüttungen">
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
          </Collapsible>
        )}

        {input.hasTg && (
          <Collapsible title="Tagesgeld &amp; Notgroschen">
            <div className="field">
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
            <div style={{ marginTop: 12 }}>
              <NumField
                label="Zinssatz Tagesgeld"
                value={input.tgRate}
                onChange={(v) => set("tgRate", v)}
                suffix="% p.a."
                step={0.1}
                min={0}
                max={15}
              />
            </div>
          </Collapsible>
        )}

        <Collapsible title="Etappen-Sparraten">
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
        </Collapsible>

        <Collapsible title="Steuern">
          <div className="field">
            <Check
              label="Kapitalertragssteuer (26,375 %) einberechnen"
              checked={input.taxEnabled}
              onChange={(v) => set("taxEnabled", v)}
            />
          </div>
          {input.type === "thes" && !input.taxEnabled && (
            <div className="hint">
              Thesaurierende ETFs werden über die Vorabpauschale besteuert — Steuer aktivieren, um sie einzubeziehen.
            </div>
          )}
          {input.taxEnabled && (
            <div className="subbox" style={{ marginTop: 10 }}>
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
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid rgba(var(--accent-rgb),0.18)" }}>
                <Check
                  label="Teilfreistellung (30 % für Aktien-ETFs)"
                  checked={input.teilfreistellung}
                  onChange={(v) => set("teilfreistellung", v)}
                />
                <div className="hint" style={{ marginTop: 6 }}>
                  30 % der Erträge bleiben bei Aktien-ETFs (≥ 51 % Aktienanteil) steuerfrei.
                </div>
              </div>
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid rgba(var(--accent-rgb),0.18)" }}>
                <Check
                  label="Vorabpauschale einberechnen"
                  checked={input.vorabpauschale}
                  onChange={(v) => set("vorabpauschale", v)}
                />
                {input.vorabpauschale && (
                  <div style={{ marginTop: 8 }}>
                    <NumField
                      label="Basiszins"
                      value={input.basiszins}
                      onChange={(v) => set("basiszins", v)}
                      suffix="% p.a."
                      step={0.01}
                      min={0}
                      max={10}
                    />
                    <div className="hint" style={{ marginTop: 6 }}>
                      Jährliche Vorab­besteuerung: Basisertrag = Depotwert × Basiszins × 70 %, gedeckelt auf den realen
                      Wertzuwachs und gemindert um Ausschüttungen.
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </Collapsible>

        <Collapsible title="Ziele &amp; Käufe">
          <GoalsSection goals={goals} result={result} onAdd={addGoal} onUpdate={updateGoal} onRemove={removeGoal} />
        </Collapsible>

        <Collapsible title="Sonderzahlungen">
          <SpecialFlowsSection flows={flows} onAdd={addFlow} onUpdate={updateFlow} onRemove={removeFlow} />
        </Collapsible>

        <Collapsible title="Mitarbeiteraktien">
          <EmployeeStockSection
            plan={input.employeeStock}
            grossSalary={input.grossSalary}
            onToggle={(on) => set("employeeStock", on ? DEFAULT_STOCK_PLAN : null)}
            onChange={(patch) =>
              set("employeeStock", { ...(input.employeeStock ?? DEFAULT_STOCK_PLAN), ...patch })
            }
            onGross={(v) => set("grossSalary", Math.max(0, v))}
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
      </div>

      {result && <Milestones input={input} result={result} onJump={(y) => set("years", Math.min(Math.max(y, 1), 50))} />}

      {input && (
        <section className="panel wd-panel">
          <div className="sec-title">Szenario-Vergleich</div>
          <ScenarioCompare base={input} realView={realView} />
        </section>
      )}

      {result && last && (
        <section className="panel wd-jump">
          <div className="wd-jump-text">
            <div className="sec-title">Entnahmephase &amp; Rentenlücke</div>
            <p className="muted">
              Dein Endvermögen von <strong>{fmt(last.tot)}</strong> wird automatisch in die Rentenlücke-Planung
              übernommen — dort vergleichst du Entnahmestrategien und schließt deine Versorgungslücke.
            </p>
          </div>
          <button className="wd-jump-btn" onClick={() => setTab("withdrawal")} aria-label="Zur Rentenlücke-Planung">
            Rentenlücke planen
            <IconArrowRight size={16} />
          </button>
        </section>
      )}

      <p className="disclaimer">
        * Historische Renditen sind keine Garantie für zukünftige Ergebnisse. Alle Berechnungen sind vereinfachte
        Schätzungen.
      </p>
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

  for (const g of input.goals ?? []) {
    if (g.type !== "target") continue;
    const Icon = GOAL_ICONS[g.icon] ?? IconTarget;
    cards.push({
      icon: <Icon size={17} />,
      label: `${g.name} (${fmt(g.amount)}) erreicht`,
      month: result.goalProgress.find((p) => p.id === g.id)?.reachedMonth ?? null,
      color: "var(--gold)",
      jump: true,
    });
  }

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

// ── Ziele & Käufe ─────────────────────────────────────────────────────────────

const GOAL_META: Record<GoalType, { label: string; color: string; amtLabel: string }> = {
  target: { label: "Sparziel", color: "var(--gold)", amtLabel: "Zielbetrag" },
  purchase: { label: "Kauf", color: "var(--red)", amtLabel: "Kaufpreis" },
  business: { label: "Gründung", color: BIZ_COLOR, amtLabel: "Kapital" },
};

const GOAL_PRESETS: { label: string; make: () => Omit<Goal, "id"> }[] = [
  { label: "Sparziel", make: () => ({ name: "Sparziel", type: "target", icon: "target", amount: 50000, year: 0, annualReturn: 0 }) },
  { label: "Hauskauf", make: () => ({ name: "Haus", type: "purchase", icon: "haus", amount: 80000, year: 10, annualReturn: 0 }) },
  { label: "Autokauf", make: () => ({ name: "Auto", type: "purchase", icon: "auto", amount: 30000, year: 5, annualReturn: 0 }) },
  { label: "Gründung", make: () => ({ name: "Gründung", type: "business", icon: "business", amount: 40000, year: 5, annualReturn: 12 }) },
];

function GoalsSection({
  goals,
  result,
  onAdd,
  onUpdate,
  onRemove,
}: {
  goals: Goal[];
  result: SimulationResult | null;
  onAdd: (g: Omit<Goal, "id">) => void;
  onUpdate: (id: number, patch: Partial<Goal>) => void;
  onRemove: (id: number) => void;
}) {
  return (
    <div className="goals">
      {goals.length === 0 ? (
        <div className="stages-empty">
          Noch keine Ziele oder Käufe. Sparziele zeigen, wann ein Betrag erreicht ist; Käufe & Gründungen
          fließen ins Vermögen ein.
        </div>
      ) : (
        goals.map((g) => {
          const meta = GOAL_META[g.type];
          const Icon = GOAL_ICONS[g.icon] ?? IconTarget;
          const reached = g.type === "target" ? result?.goalProgress.find((p) => p.id === g.id)?.reachedMonth ?? null : null;
          return (
            <div className="goal-row" key={g.id} style={{ borderLeft: `3px solid ${meta.color}` }}>
              <div className="goal-head">
                <span className="goal-ic" style={{ background: meta.color + "1c", color: meta.color }}>
                  <Icon size={16} />
                </span>
                <input
                  className="goal-name"
                  value={g.name}
                  placeholder="Bezeichnung"
                  onChange={(e) => onUpdate(g.id, { name: e.target.value })}
                />
                <span className="goal-tag" style={{ color: meta.color }}>{meta.label}</span>
                <button className="icon-btn" title="Entfernen" onClick={() => onRemove(g.id)}>✕</button>
              </div>
              <div className="goal-fields">
                <NumField
                  label={meta.amtLabel}
                  value={g.amount}
                  onChange={(v) => onUpdate(g.id, { amount: Math.max(0, v) })}
                  suffix="€"
                  step={1000}
                />
                {g.type !== "target" && (
                  <NumField
                    label="Im Jahr"
                    value={g.year}
                    onChange={(v) => onUpdate(g.id, { year: Math.min(Math.max(0, v), 49) })}
                    step={1}
                  />
                )}
                {g.type === "business" && (
                  <NumField
                    label="Rendite"
                    value={g.annualReturn}
                    onChange={(v) => onUpdate(g.id, { annualReturn: Math.max(0, v) })}
                    suffix="% p.a."
                    step={1}
                  />
                )}
              </div>
              {g.type === "target" && (
                <div className="goal-status" style={{ color: reached != null ? "var(--green)" : "var(--muted)" }}>
                  {reached != null
                    ? `Erreicht in Jahr ${Math.floor(reached / 12)}, Monat ${reached % 12 || 12}`
                    : result
                      ? "Nicht innerhalb von 100 Jahren erreicht"
                      : "…"}
                </div>
              )}
              {g.type === "business" && (
                <div className="goal-status muted">
                  {fmt(g.amount)} werden in Jahr {g.year} entnommen und wachsen mit {g.annualReturn} % p.a. weiter.
                </div>
              )}
              {g.type === "purchase" && (
                <div className="goal-status muted">{fmt(g.amount)} fließen in Jahr {g.year} aus dem Vermögen ab.</div>
              )}
            </div>
          );
        })
      )}
      <div className="goal-add">
        {GOAL_PRESETS.map((p) => (
          <button key={p.label} className="btn ghost-accent" onClick={() => onAdd(p.make())}>
            + {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Sonderzahlungen (Erbe, Bonus, Anschaffungen) ──────────────────────────────

const FLOW_ICONS: Record<SpecialFlowIcon, (p: { size?: number }) => React.ReactNode> = {
  erbe: IconWallet,
  bonus: IconCoins,
  haus: IconHome,
  auto: IconCar,
  custom: IconTransfer,
};

const FLOW_PRESETS: { label: string; make: () => Omit<SpecialFlow, "id"> }[] = [
  { label: "Erbe", make: () => ({ name: "Erbschaft", amount: 50000, year: 10, month: 0, recurring: false, intervalMonths: 12, icon: "erbe" }) },
  { label: "Bonus", make: () => ({ name: "Bonus", amount: 5000, year: 1, month: 0, recurring: true, intervalMonths: 12, icon: "bonus" }) },
  { label: "Anschaffung", make: () => ({ name: "Anschaffung", amount: -20000, year: 5, month: 0, recurring: false, intervalMonths: 12, icon: "custom" }) },
];

function SpecialFlowsSection({
  flows,
  onAdd,
  onUpdate,
  onRemove,
}: {
  flows: SpecialFlow[];
  onAdd: (f: Omit<SpecialFlow, "id">) => void;
  onUpdate: (id: number, patch: Partial<SpecialFlow>) => void;
  onRemove: (id: number) => void;
}) {
  return (
    <div className="goals">
      {flows.length === 0 ? (
        <div className="stages-empty">
          Keine Sonderzahlungen. Zuflüsse (Erbe, Bonus) erhöhen das Depot, Abflüsse (Anschaffung) werden entnommen —
          jeweils im gewählten Jahr, optional wiederkehrend.
        </div>
      ) : (
        flows.map((f) => {
          const isIn = f.amount >= 0;
          const col = isIn ? "var(--green)" : "var(--red)";
          const mag = Math.abs(f.amount);
          const Icon = FLOW_ICONS[f.icon] ?? IconTransfer;
          const setDir = (dir: "in" | "out") => onUpdate(f.id, { amount: (dir === "in" ? 1 : -1) * mag });
          const setMag = (v: number) => onUpdate(f.id, { amount: (isIn ? 1 : -1) * Math.max(0, v) });
          return (
            <div className="goal-row" key={f.id} style={{ borderLeft: `3px solid ${col}` }}>
              <div className="goal-head">
                <span className="goal-ic" style={{ background: col + "1c", color: col }}>
                  <Icon size={16} />
                </span>
                <input
                  className="goal-name"
                  value={f.name}
                  placeholder="Bezeichnung"
                  onChange={(e) => onUpdate(f.id, { name: e.target.value })}
                />
                <span className="goal-tag" style={{ color: col }}>{isIn ? "Zufluss" : "Abfluss"}</span>
                <button className="icon-btn" title="Entfernen" onClick={() => onRemove(f.id)}>✕</button>
              </div>
              <div style={{ marginBottom: 10 }}>
                <Toggle
                  options={[
                    { value: "in", label: "Zufluss (+)" },
                    { value: "out", label: "Abfluss (−)" },
                  ]}
                  value={isIn ? "in" : "out"}
                  onChange={setDir}
                />
              </div>
              <div className="goal-fields">
                <NumField label="Betrag" value={mag} onChange={setMag} suffix="€" step={1000} />
                <NumField
                  label="Im Jahr"
                  value={f.year}
                  onChange={(v) => onUpdate(f.id, { year: Math.min(Math.max(0, v), 49) })}
                  step={1}
                />
                <NumField
                  label="Monat"
                  value={f.month + 1}
                  onChange={(v) => onUpdate(f.id, { month: Math.min(Math.max(1, v), 12) - 1 })}
                  step={1}
                  min={1}
                  max={12}
                />
              </div>
              <div style={{ marginTop: 10 }}>
                <Check
                  label="Wiederkehrend"
                  checked={f.recurring}
                  onChange={(v) => onUpdate(f.id, { recurring: v })}
                />
                {f.recurring && (
                  <div style={{ marginTop: 8 }}>
                    <Toggle
                      options={[
                        { value: "12", label: "jährlich" },
                        { value: "1", label: "monatlich" },
                      ]}
                      value={String(f.intervalMonths) as "12" | "1"}
                      onChange={(v) => onUpdate(f.id, { intervalMonths: Number(v) })}
                    />
                  </div>
                )}
              </div>
              <div className="goal-status muted" style={{ marginTop: 8 }}>
                {isIn ? "+" : "−"}
                {fmt(mag)} {isIn ? "fließen ins Depot" : "werden entnommen"} ab Jahr {f.year}, Monat {f.month + 1}
                {f.recurring ? ` — wiederkehrend ${f.intervalMonths === 1 ? "monatlich" : "jährlich"}` : " (einmalig)"}.
              </div>
            </div>
          );
        })
      )}
      <div className="goal-add">
        {FLOW_PRESETS.map((p) => (
          <button key={p.label} className="btn ghost-accent" onClick={() => onAdd(p.make())}>
            + {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Mitarbeiteraktien ─────────────────────────────────────────────────────────

function EmployeeStockSection({
  plan,
  grossSalary,
  onToggle,
  onChange,
  onGross,
}: {
  plan: EmployeeStockPlan | null;
  grossSalary: number;
  onToggle: (on: boolean) => void;
  onChange: (patch: Partial<EmployeeStockPlan>) => void;
  onGross: (v: number) => void;
}) {
  const [salaryPeriod, setSalaryPeriod] = useState<"month" | "year">("month");

  if (!plan) {
    return (
      <div>
        <div className="stages-empty">
          Aktienpaket vom Arbeitgeber: Zuteilung als geldwerter Vorteil (mindert das Netto), wächst als
          eigene Vermögensposition und wird nach Plan verkauft — Erlös wahlweise ins Depot, Tagesgeld oder
          als Auszahlung.
        </div>
        <button className="btn ghost-accent" onClick={() => onToggle(true)} style={{ marginTop: 10 }}>
          <IconCoins size={14} /> Mitarbeiteraktien aktivieren
        </button>
      </div>
    );
  }

  const allocSum = plan.allocPortfolioPct + plan.allocTagesgeldPct + plan.allocPayoutPct;
  const allocWarn = Math.abs(allocSum - 100) > 0.5;

  return (
    <div className="goals">
      <div className="goal-row" style={{ borderLeft: `3px solid ${STOCK_COLOR}` }}>
        <div className="goal-head">
          <span className="goal-ic" style={{ background: STOCK_COLOR + "1c", color: STOCK_COLOR }}>
            <IconCoins size={16} />
          </span>
          <span className="goal-name" style={{ fontWeight: 700 }}>Aktienpaket</span>
          <button className="icon-btn" title="Entfernen" onClick={() => onToggle(false)}>✕</button>
        </div>

        {/* Zuteilung */}
        <div className="field">
          <label>Zuteilung als</label>
          <Toggle
            options={[
              { value: "fixedAmount", label: "Festbetrag (€)" },
              { value: "percentOfGross", label: "% vom Brutto" },
            ]}
            value={plan.grantType}
            onChange={(v) => onChange({ grantType: v as GrantType })}
          />
        </div>
        <NumField
          label={plan.grantType === "fixedAmount" ? "Betrag je Zuteilung" : "Anteil vom Jahresbrutto"}
          value={plan.grantValue}
          onChange={(v) => onChange({ grantValue: Math.max(0, v) })}
          suffix={plan.grantType === "fixedAmount" ? "€" : "%"}
          step={plan.grantType === "fixedAmount" ? 500 : 1}
        />
        <div className="field" style={{ marginTop: 10 }}>
          <label>Brutto-Gehalt (für Steuerberechnung)</label>
          <Toggle
            options={[
              { value: "month", label: "pro Monat" },
              { value: "year", label: "pro Jahr" },
            ]}
            value={salaryPeriod}
            onChange={(v) => setSalaryPeriod(v as "month" | "year")}
          />
        </div>
        <NumField
          label={salaryPeriod === "year" ? "Brutto-Jahresgehalt" : "Brutto-Monatsgehalt"}
          value={salaryPeriod === "year" ? Math.round(grossSalary * 12) : grossSalary}
          onChange={(v) => onGross(salaryPeriod === "year" ? v / 12 : v)}
          suffix="€"
          step={salaryPeriod === "year" ? 1000 : 100}
        />
        <div className="field" style={{ marginTop: 10 }}>
          <label>Turnus</label>
          <Toggle
            options={[
              { value: "once", label: "Einmalig" },
              { value: "yearly", label: "Jährlich" },
              { value: "monthly", label: "Monatlich" },
            ]}
            value={plan.grantFrequency}
            onChange={(v) => onChange({ grantFrequency: v as GrantFrequency })}
          />
        </div>
        <NumField
          label="Erwartete Rendite des Pakets"
          value={plan.expReturn}
          onChange={(v) => onChange({ expReturn: Math.max(0, v) })}
          suffix="% p.a."
          step={0.5}
        />
        {grossSalary <= 0 && (
          <div className="hint warn" style={{ marginTop: 6 }}>
            Ohne Brutto-Gehalt wird keine Abgabenlast berechnet — die Zuteilung fließt steuerfrei ins Paket.
          </div>
        )}

        {/* Verkaufsplan */}
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid rgba(var(--accent-rgb),0.18)" }}>
          <div className="sec-title" style={{ marginBottom: 8 }}>Verkaufsplan</div>
          <div className="goal-fields">
            <NumField
              label="Verkaufsintervall"
              value={plan.sellIntervalMonths}
              onChange={(v) => onChange({ sellIntervalMonths: Math.max(0, Math.round(v)) })}
              suffix="Monate"
              step={1}
              hint="0 = sofort bei Zuteilung"
            />
            <NumField
              label="Verkaufsanteil je Mal"
              value={plan.sellPercentPerEvent}
              onChange={(v) => onChange({ sellPercentPerEvent: Math.min(Math.max(0, v), 100) })}
              suffix="%"
              step={5}
            />
          </div>
        </div>

        {/* Drei-Wege-Allokation des Erlöses */}
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid rgba(var(--accent-rgb),0.18)" }}>
          <div className="sec-title" style={{ marginBottom: 8 }}>Verwendung des Erlöses</div>
          <div className="goal-fields">
            <NumField
              label="ins Depot"
              value={plan.allocPortfolioPct}
              onChange={(v) => onChange({ allocPortfolioPct: Math.min(Math.max(0, v), 100) })}
              suffix="%"
              step={5}
            />
            <NumField
              label="ins Tagesgeld"
              value={plan.allocTagesgeldPct}
              onChange={(v) => onChange({ allocTagesgeldPct: Math.min(Math.max(0, v), 100) })}
              suffix="%"
              step={5}
            />
            <NumField
              label="Auszahlung"
              value={plan.allocPayoutPct}
              onChange={(v) => onChange({ allocPayoutPct: Math.min(Math.max(0, v), 100) })}
              suffix="%"
              step={5}
            />
          </div>
          <div className={`hint ${allocWarn ? "warn" : ""}`} style={{ marginTop: 6 }}>
            Summe: {Math.round(allocSum)} %{allocWarn ? " — sollte 100 % ergeben" : ""}
          </div>
        </div>

        {/* Arbeitgeber-Matching */}
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid rgba(var(--accent-rgb),0.18)" }}>
          <Check
            label="Arbeitgeber-Matching"
            checked={plan.employerMatchEnabled}
            onChange={(v) => onChange({ employerMatchEnabled: v })}
          />
          {plan.employerMatchEnabled && (
            <div className="goal-fields" style={{ marginTop: 8 }}>
              <NumField
                label="Matching-Satz"
                value={plan.employerMatchPercent}
                onChange={(v) => onChange({ employerMatchPercent: Math.max(0, v) })}
                suffix="%"
                step={5}
                hint="% des Mitarbeiter-Betrags"
              />
              <NumField
                label="Matching-Cap (Jahr)"
                value={plan.employerMatchCapAnnual ?? 0}
                onChange={(v) => onChange({ employerMatchCapAnnual: v > 0 ? v : null })}
                suffix="€"
                step={500}
                hint="0 = kein Limit"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Chart ────────────────────────────────────────────────────────────────────

const tooltipStyle = {
  background: "var(--surface)",
  border: "1px solid var(--line)",
  borderRadius: 10,
  fontSize: 12.5,
  boxShadow: "var(--shadow-lg)",
};

const TG_COLOR = "#0284c7";

function useChartData(result: SimulationResult, realView: boolean) {
  return useMemo(() => {
    const bandByMonth = new Map(result.bands.map((b) => [b.month, b]));
    return result.rows.map((r) => {
      const f = realView ? r.realFactor : 1;
      const b = bandByMonth.get(r.month);
      return {
        label: rowLabel(r.month, result.stepMonths),
        month: r.month,
        tot: Math.round(r.tot * f),
        inv: Math.round(r.inv * f),
        etf: Math.round(r.etf * f),
        tg: Math.round(r.tg * f),
        biz: Math.round(r.biz * f),
        stock: Math.round(r.stock * f),
        band: b ? ([Math.round(b.p10 * f), Math.round(b.p90 * f)] as [number, number]) : undefined,
        p50: b ? Math.round(b.p50 * f) : undefined,
      };
    });
  }, [result, realView]);
}

function yTick(v: number): string {
  return v >= 1e6 ? (v / 1e6).toFixed(1) + " Mio" : (v / 1000).toFixed(0) + "K";
}

function PortfolioTooltip({
  active,
  payload,
  label,
  showTg,
}: {
  active?: boolean;
  payload?: Array<{ payload: { tot: number; etf: number; tg: number; biz: number; stock: number; inv: number } }>;
  label?: string;
  showTg: boolean;
}) {
  if (!active || !payload || !payload.length) return null;
  const r = payload[0].payload;
  // Bestandteile in Stapel-Reihenfolge (von unten nach oben): Tagesgeld → ETF → Unternehmen → Mitarbeiteraktien
  const parts: { label: string; value: number; color: string }[] = [
    ...(showTg ? [{ label: "Tagesgeld", value: r.tg, color: TG_COLOR }] : []),
    { label: "ETF-Portfolio", value: r.etf, color: "var(--accent)" },
    ...(r.biz > 0 ? [{ label: "Unternehmen", value: r.biz, color: BIZ_COLOR }] : []),
    ...(r.stock > 0 ? [{ label: "Mitarbeiteraktien", value: r.stock, color: STOCK_COLOR }] : []),
  ];
  return (
    <div style={{ ...tooltipStyle, padding: "11px 13px", minWidth: 210 }}>
      <div style={{ fontSize: 11.5, color: "var(--muted)", marginBottom: 7 }}>{label}</div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 18, alignItems: "baseline" }}>
        <span style={{ fontWeight: 600, color: "var(--text)" }}>Gesamtvermögen</span>
        <span style={{ fontWeight: 700, fontSize: 14, color: "var(--text)", fontVariantNumeric: "tabular-nums" }}>
          {fmt(r.tot)}
        </span>
      </div>
      <div style={{ marginTop: 6, paddingLeft: 2 }}>
        {parts.map((p) => (
          <div
            key={p.label}
            style={{ display: "flex", justifyContent: "space-between", gap: 18, padding: "2px 0", fontSize: 12.5 }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 7, color: "var(--muted)" }}>
              <span style={{ width: 9, height: 9, borderRadius: 2, background: p.color, display: "inline-block" }} />
              {p.label}
            </span>
            <span style={{ color: p.color, fontVariantNumeric: "tabular-nums" }}>{fmt(p.value)}</span>
          </div>
        ))}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 18,
          padding: "2px 0",
          marginTop: 6,
          paddingTop: 7,
          fontSize: 12.5,
          borderTop: "1px solid var(--line)",
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 7, color: "var(--muted)" }}>
          <span style={{ width: 9, height: 0, borderTop: "2px dashed #aab6c6", display: "inline-block" }} />
          Eingezahlt
        </span>
        <span style={{ color: "var(--muted)", fontVariantNumeric: "tabular-nums" }}>{fmt(r.inv)}</span>
      </div>
    </div>
  );
}

function PortfolioChart({ input, result, realView }: { input: SimulationInput; result: SimulationResult; realView: boolean }) {
  const data = useChartData(result, realView);
  const hasBiz = data.some((d) => d.biz > 0);
  const hasStock = data.some((d) => d.stock > 0);
  const hasBands = result.bands.length > 0;
  const eventGoals = (input.goals ?? []).filter((g) => g.type === "purchase" || g.type === "business");
  const divGoalEtfNeed =
    input.type === "dist" && input.divThresh && input.divYield > 0
      ? (input.divThreshMode === "sparrate" ? input.savingsRate : input.divThreshAmt) / (input.divYield / 100 / 12)
      : null;

  return (
    <div className="chart-card chart-hero">
      <div className="chart-lbl">
        Vermögensentwicklung &amp; Aufteilung
        <span className="chart-mode">{realView ? "heutige Kaufkraft" : "nominal"}</span>
      </div>
      <ResponsiveContainer width="100%" height={520}>
        <ComposedChart data={data} margin={{ top: 8, right: 18, left: 6, bottom: 0 }}>
          <defs>
            <linearGradient id="gEtf" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.36} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.2} />
            </linearGradient>
            <linearGradient id="gTg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={TG_COLOR} stopOpacity={0.55} />
              <stop offset="100%" stopColor={TG_COLOR} stopOpacity={0.34} />
            </linearGradient>
            <linearGradient id="gBiz" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={BIZ_COLOR} stopOpacity={0.5} />
              <stop offset="100%" stopColor={BIZ_COLOR} stopOpacity={0.3} />
            </linearGradient>
            <linearGradient id="gStock" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={STOCK_COLOR} stopOpacity={0.5} />
              <stop offset="100%" stopColor={STOCK_COLOR} stopOpacity={0.3} />
            </linearGradient>
            <linearGradient id="gBand" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--gold)" stopOpacity={0.22} />
              <stop offset="100%" stopColor="var(--gold)" stopOpacity={0.08} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e9f0" />
          <XAxis dataKey="label" stroke="#93a1b5" fontSize={11} minTickGap={28} />
          <YAxis stroke="#93a1b5" fontSize={11} tickFormatter={yTick} width={56} />
          <Tooltip content={<PortfolioTooltip showTg={input.hasTg} />} />
          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
          {input.hasTg && (
            <Area
              name="Tagesgeld"
              type="monotone"
              dataKey="tg"
              stackId="w"
              stroke={TG_COLOR}
              strokeWidth={2}
              fill="url(#gTg)"
              dot={false}
              animationDuration={500}
            />
          )}
          <Area
            name="ETF-Portfolio"
            type="monotone"
            dataKey="etf"
            stackId="w"
            stroke="var(--accent)"
            strokeWidth={2}
            fill="url(#gEtf)"
            dot={false}
            animationDuration={500}
          />
          {hasBiz && (
            <Area
              name="Unternehmen"
              type="monotone"
              dataKey="biz"
              stackId="w"
              stroke={BIZ_COLOR}
              strokeWidth={2}
              fill="url(#gBiz)"
              dot={false}
              animationDuration={500}
            />
          )}
          {hasStock && (
            <Area
              name="Mitarbeiteraktien"
              type="monotone"
              dataKey="stock"
              stackId="w"
              stroke={STOCK_COLOR}
              strokeWidth={2}
              fill="url(#gStock)"
              dot={false}
              animationDuration={500}
            />
          )}
          {hasBands && (
            <Area
              name="Rendite-Korridor (10–90 %)"
              type="monotone"
              dataKey="band"
              stroke="none"
              fill="url(#gBand)"
              dot={false}
              activeDot={false}
              animationDuration={500}
            />
          )}
          {hasBands && (
            <Line
              name="Median (50 %)"
              type="monotone"
              dataKey="p50"
              stroke="var(--gold)"
              strokeWidth={2}
              strokeDasharray="2 4"
              dot={false}
              animationDuration={500}
            />
          )}
          <Line
            name="Eingezahltes Kapital"
            type="monotone"
            dataKey="inv"
            stroke="#aab6c6"
            strokeWidth={2}
            strokeDasharray="6 5"
            dot={false}
            animationDuration={500}
          />
          {input.hasTargetWealth && !realView && (
            <ReferenceLine
              y={input.targetWealth}
              stroke="var(--gold)"
              strokeDasharray="4 3"
              label={{ value: `Ziel ${fmt(input.targetWealth)}`, fill: "var(--gold)", fontSize: 11, position: "insideTopRight" }}
            />
          )}
          {divGoalEtfNeed !== null && !realView && (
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
          {input.stages.map((st) => (
            <ReferenceLine
              key={st.id}
              x={`Jahr ${st.year}`}
              stroke="rgba(192,138,30,0.45)"
              strokeDasharray="5 4"
              label={{ value: `J${st.year}`, fill: "rgba(192,138,30,0.85)", fontSize: 10, position: "insideTop" }}
            />
          ))}
          {eventGoals.map((g) => {
            const col = g.type === "business" ? BIZ_COLOR : "var(--red)";
            return (
              <ReferenceLine
                key={`goal-${g.id}`}
                x={`Jahr ${g.year}`}
                stroke={col}
                strokeDasharray="3 4"
                label={{ value: g.name, fill: col, fontSize: 10, position: "insideTopLeft" }}
              />
            );
          })}
          {(input.specialFlows ?? []).map((f) => {
            const col = f.amount >= 0 ? "var(--green)" : "var(--red)";
            return (
              <ReferenceLine
                key={`flow-${f.id}`}
                x={`Jahr ${f.year}`}
                stroke={col}
                strokeDasharray="2 3"
                label={{
                  value: `${f.amount >= 0 ? "+" : "−"}${f.name}`,
                  fill: col,
                  fontSize: 10,
                  position: "insideBottomLeft",
                }}
              />
            );
          })}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
