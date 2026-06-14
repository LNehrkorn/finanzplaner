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
import {
  IconBank,
  IconCar,
  IconCoins,
  IconHome,
  IconLink,
  IconRocket,
  IconTarget,
} from "@/components/icons";
import { clampDividend, clampReturn, nextId, useApp } from "@/app/provider";
import type { Goal, GoalIcon, GoalType, SimulationInput, SimulationResult } from "@/types";

const BIZ_COLOR = "#7c3aed";

const GOAL_ICONS: Record<GoalIcon, (p: { size?: number }) => React.ReactNode> = {
  haus: IconHome,
  auto: IconCar,
  business: IconRocket,
  target: IconTarget,
  custom: IconTarget,
};

export function SimulationTab() {
  const { simInput: input, setSimInput, bounds, error: appError, linkSource, setLinkSource, setTab } = useApp();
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

      {/* ── Steuerleiste: Kern-Regler auf einen Blick ── */}
      <section className="panel sim-controls">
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
          hint={input.netSalary > 0 ? `${pctOf(input.savingsRate, input.netSalary)} vom Netto` : undefined}
        />

        <div className="sim-ctrl">
          <span className="ctrl-label">Aufteilung</span>
          <div className="split-inputs">
            <NumField label="ETF" value={input.etfAmount} onChange={(v) => set("etfAmount", v)} suffix="€" step={50} />
            {input.hasTg && (
              <NumField label="Tagesgeld" value={input.tgAmount} onChange={(v) => set("tgAmount", v)} suffix="€" step={50} />
            )}
          </div>
          {input.hasTg && (
            <div className="split-bar" title={`ETF ${Math.round(etfPct)}% · Tagesgeld ${Math.round(100 - etfPct)}%`}>
              <div className="seg-etf" style={{ width: `${etfPct}%` }} />
              <div className="seg-tg" style={{ width: `${100 - etfPct}%` }} />
            </div>
          )}
          <Check label="Tagesgeld besparen" checked={input.hasTg} onChange={(v) => set("hasTg", v)} />
          {splitWarn && <div className="hint warn">Summe weicht von der Sparrate ab</div>}
        </div>

        <div className="sim-ctrl">
          <RangeField
            label="Anlagehorizont"
            value={input.years}
            onChange={(v) => set("years", v)}
            min={1}
            max={50}
            display={`${input.years} Jahre`}
          />
          {result && result.stepMonths < 12 && (
            <div className="hint">Chart in {result.stepMonths === 1 ? "Monats" : "Quartals"}-Schritten</div>
          )}
        </div>

        <div className="sim-ctrl">
          <RangeField
            label="Erwartete Jahresrendite"
            value={input.etfReturn}
            onChange={(v) => set("etfReturn", clampReturn(v, bounds))}
            min={bounds?.minReturn ?? 3}
            max={bounds?.maxReturn ?? 10}
            step={0.5}
            display={`${input.etfReturn.toLocaleString("de-DE")} %`}
          />
          <div style={{ marginTop: 8 }}>
            <Toggle
              options={[
                { value: "thes", label: "Thesaurierend" },
                { value: "dist", label: "Ausschüttend" },
              ]}
              value={input.type}
              onChange={(v) => set("type", v)}
            />
          </div>
        </div>
      </section>

      {/* ── Kennzahlen ── */}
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
        {showTaxPaid && <Stat label="Gezahlte Steuern ges." value={last ? fmt(last.taxPaid) : "—"} tone="red" />}
      </div>

      {result && <Milestones input={input} result={result} onJump={(y) => set("years", Math.min(Math.max(y, 1), 50))} />}

      {/* ── Großer Graph ── */}
      {result && <PortfolioChart input={input} result={result} />}

      {/* ── Detail-Einstellungen ── */}
      <div className="sim-details">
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

// ── Chart ────────────────────────────────────────────────────────────────────

const tooltipStyle = {
  background: "#ffffff",
  border: "1px solid var(--line)",
  borderRadius: 10,
  fontSize: 12.5,
  boxShadow: "0 8px 24px rgba(21,36,59,0.12)",
};

const TG_COLOR = "#0284c7";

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
        biz: Math.round(r.biz),
      })),
    [result]
  );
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
  payload?: Array<{ payload: { tot: number; etf: number; tg: number; biz: number; inv: number } }>;
  label?: string;
  showTg: boolean;
}) {
  if (!active || !payload || !payload.length) return null;
  const r = payload[0].payload;
  // Bestandteile in Stapel-Reihenfolge (von unten nach oben): Tagesgeld → ETF → Unternehmen
  const parts: { label: string; value: number; color: string }[] = [
    ...(showTg ? [{ label: "Tagesgeld", value: r.tg, color: TG_COLOR }] : []),
    { label: "ETF-Portfolio", value: r.etf, color: "var(--accent)" },
    ...(r.biz > 0 ? [{ label: "Unternehmen", value: r.biz, color: BIZ_COLOR }] : []),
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
        <span style={{ color: "#8b99ab", fontVariantNumeric: "tabular-nums" }}>{fmt(r.inv)}</span>
      </div>
    </div>
  );
}

function PortfolioChart({ input, result }: { input: SimulationInput; result: SimulationResult }) {
  const data = useChartData(result);
  const hasBiz = data.some((d) => d.biz > 0);
  const eventGoals = (input.goals ?? []).filter((g) => g.type === "purchase" || g.type === "business");
  const divGoalEtfNeed =
    input.type === "dist" && input.divThresh && input.divYield > 0
      ? (input.divThreshMode === "sparrate" ? input.savingsRate : input.divThreshAmt) / (input.divYield / 100 / 12)
      : null;

  return (
    <div className="chart-card chart-hero">
      <div className="chart-lbl">Vermögensentwicklung &amp; Aufteilung</div>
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
          {input.hasTargetWealth && (
            <ReferenceLine
              y={input.targetWealth}
              stroke="var(--gold)"
              strokeDasharray="4 3"
              label={{ value: `Ziel ${fmt(input.targetWealth)}`, fill: "var(--gold)", fontSize: 11, position: "insideTopRight" }}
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
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
