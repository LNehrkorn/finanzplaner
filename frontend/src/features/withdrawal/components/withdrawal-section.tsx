import { useEffect, useMemo, useState } from "react";
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { calcWithdrawal } from "../api";
import { NumField, RangeField, Toggle } from "@/components/form-fields";
import { Stat } from "@/components/ui-elements";
import { fmt } from "@/utils/format";
import type { WithdrawalInput, WithdrawalResult, WithdrawalStrategy } from "@/types";

/** Entnahme-spezifische Parameter (Start-Kapital, Jahre & Inflation kommen aus der Ansparphase). */
interface Params {
  retirementAge: number;
  lifeExpectancy: number;
  strategy: WithdrawalStrategy;
  withdrawalRate: number;
  expectedReturn: number;
  returnVolatility: number;
  statutoryPension: number;
  dividendYield: number;
  monthlyNeed: number;
}

const DEFAULTS: Params = {
  retirementAge: 67,
  lifeExpectancy: 90,
  strategy: "fixed4pct",
  withdrawalRate: 4,
  expectedReturn: 5,
  returnVolatility: 12,
  statutoryPension: 0,
  dividendYield: 2,
  monthlyNeed: 2000,
};

const PENSION_COLOR = "#0284c7";
const DIVIDEND_COLOR = "var(--gold)";
const WITHDRAWAL_COLOR = "var(--accent)";

type Tone = "green" | "gold" | "red";
const coverageTone = (c: number): Tone => (c >= 100 ? "green" : c >= 80 ? "gold" : "red");

export function WithdrawalSection({
  startCapital,
  yearsToRetirement,
  inflationRate,
  realView,
}: {
  startCapital: number;
  yearsToRetirement: number;
  inflationRate: number;
  realView: boolean;
}) {
  const [p, setP] = useState<Params>(DEFAULTS);
  const [result, setResult] = useState<WithdrawalResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof Params>(key: K, val: Params[K]) => setP((prev) => ({ ...prev, [key]: val }));

  const input: WithdrawalInput = useMemo(
    () => ({ ...p, startCapital, yearsToRetirement, inflationRate }),
    [p, startCapital, yearsToRetirement, inflationRate]
  );

  useEffect(() => {
    if (startCapital <= 0) return;
    let cancelled = false;
    calcWithdrawal(input)
      .then((r) => !cancelled && (setResult(r), setError(null)))
      .catch((e) => !cancelled && setError(String(e)));
    return () => {
      cancelled = true;
    };
  }, [input, startCapital]);

  if (startCapital <= 0)
    return (
      <div className="muted" style={{ padding: "8px 2px" }}>
        Sobald die Ansparphase ein Endvermögen liefert, kann hier die Entnahme geplant werden.
      </div>
    );

  const rateLabel = p.strategy === "dynamic" ? "Entnahme p.a. (vom Depot)" : "Startentnahme p.a. (vom Endvermögen)";

  return (
    <div>
      <div className="wd-intro">
        Knüpft an dein Endvermögen von <strong>{fmt(startCapital)}</strong> an (nominal bei Renteneintritt) und vergleicht
        zwei Wege: <strong>nur Dividenden</strong> (Depot bleibt unangetastet) gegen <strong>mit Entnahmestrategie</strong>{" "}
        (zusätzlicher Substanzabbau). Beträge in heutiger Kaufkraft eingeben — alle Auszahlungen sind nach{" "}
        <strong>Abgeltungssteuer</strong> gerechnet.
      </div>

      <div className="wd-controls">
        <RangeField
          label="Renteneintrittsalter"
          value={p.retirementAge}
          onChange={(v) => set("retirementAge", v)}
          min={55}
          max={75}
          display={`${p.retirementAge} Jahre`}
        />
        <RangeField
          label="Lebenserwartung"
          value={p.lifeExpectancy}
          onChange={(v) => set("lifeExpectancy", Math.max(v, p.retirementAge + 1))}
          min={75}
          max={100}
          display={`${p.lifeExpectancy} Jahre`}
        />
        <div className="field">
          <label>Entnahmestrategie</label>
          <Toggle
            options={[
              { value: "fixed4pct", label: "4 %-Regel" },
              { value: "dynamic", label: "Dynamisch" },
            ]}
            value={p.strategy}
            onChange={(v) => set("strategy", v)}
          />
          <div className="hint" style={{ marginTop: 6 }}>
            {p.strategy === "fixed4pct"
              ? "Feste Startrate vom Endvermögen, danach jährlich an die Inflation angepasst — konstante Kaufkraft, kann aber das Kapital aufzehren."
              : "Jedes Jahr ein fester Prozentsatz des aktuellen Depotwerts — das Depot geht nie ganz auf null, dafür schwankt die Entnahme mit dem Depot und kann unter den Bedarf rutschen."}
          </div>
        </div>
        <RangeField
          label={rateLabel}
          value={p.withdrawalRate}
          onChange={(v) => set("withdrawalRate", v)}
          min={1}
          max={8}
          step={0.5}
          display={`${p.withdrawalRate.toLocaleString("de-DE")} %`}
        />
        <RangeField
          label="Rendite im Ruhestand"
          value={p.expectedReturn}
          onChange={(v) => set("expectedReturn", v)}
          min={0}
          max={9}
          step={0.5}
          display={`${p.expectedReturn.toLocaleString("de-DE")} %`}
        />
        <RangeField
          label="Dividendenrendite p.a."
          value={p.dividendYield}
          onChange={(v) => set("dividendYield", v)}
          min={0}
          max={6}
          step={0.5}
          display={`${p.dividendYield.toLocaleString("de-DE")} %`}
        />
        <NumField
          label="Gesetzliche Rente (heute)"
          value={p.statutoryPension}
          onChange={(v) => set("statutoryPension", Math.max(0, v))}
          suffix="€ / Monat"
          step={100}
          hint="Wert aus deiner Renteninformation"
        />
        <NumField
          label="Bedarf im Ruhestand (heute)"
          value={p.monthlyNeed}
          onChange={(v) => set("monthlyNeed", Math.max(0, v))}
          suffix="€ / Monat"
          step={100}
        />
      </div>

      {error && <div className="err" style={{ marginTop: 12 }}>Fehler: {error}</div>}

      {result && <IncomeOverview result={result} params={p} />}
      {result && <ShortfallNote result={result} />}
      {result && <WealthChart result={result} realView={realView} />}
      {result && <SecondaryStats result={result} params={p} realView={realView} />}
      {result && <IncomeTimelineChart result={result} params={p} realView={realView} />}
      {result && <Explanation result={result} params={p} />}
    </div>
  );
}

interface Segment {
  label: string;
  value: number;
  color: string;
}

/** Ein Einkommens-Pfeiler: großes Netto-Total, Aufschlüsselungs-Balken gegen den Bedarf, Chips, Deckung. */
function IncomePillar({
  title,
  subtitle,
  total,
  need,
  scale,
  segments,
  coverage,
  primary,
}: {
  title: string;
  subtitle: string;
  total: number;
  need: number;
  scale: number;
  segments: Segment[];
  coverage: number;
  primary?: boolean;
}) {
  const tone = coverageTone(coverage);
  const pct = (v: number) => `${Math.min(100, (v / scale) * 100)}%`;
  return (
    <div className={`wd-pillar${primary ? " primary" : ""}`}>
      <div className="wd-pillar-head">
        <span className="wd-pillar-title">{title}</span>
        <span className="wd-pillar-sub">{subtitle}</span>
      </div>
      <div className="wd-pillar-total">
        {fmt(total)} <span className="wd-pillar-unit">/ Mo.</span>
      </div>
      <div className="wd-bar" role="img" aria-label={`${coverage}% des Bedarfs gedeckt`}>
        {segments.map((s) => (
          <div key={s.label} className="wd-bar-seg" style={{ width: pct(s.value), background: s.color }} />
        ))}
        <div className="wd-bar-need" style={{ left: pct(need) }} title={`Bedarf ${fmt(need)}`} />
      </div>
      <div className="wd-chips">
        {segments.map((s) => (
          <span key={s.label} className="wd-chip">
            <i style={{ background: s.color }} />
            {s.label} <b>{fmt(s.value)}</b>
          </span>
        ))}
      </div>
      <div className={`wd-coverage ${tone}`}>{coverage}% des Bedarfs gedeckt</div>
    </div>
  );
}

/**
 * Hero: "Wie viel habe ich wirklich im Monat" — beide Pfade direkt vergleichbar.
 * Bewusst immer in heutiger Kaufkraft, damit die Werte zu den "(heute)"-Eingaben passen.
 * Die nominale Hochrechnung auf den Renteneintritt wäre als Überschrift irreführend.
 */
function IncomeOverview({ result, params }: { result: WithdrawalResult; params: Params }) {
  const pension = result.initialPensionReal;
  const divOnlyDiv = result.initialDivOnlyDividendReal;
  const wdDiv = result.initialDividendReal;
  const wd = result.initialMonthlyWithdrawalReal;
  const incomeDivOnly = result.initialIncomeDivOnlyReal;
  const incomeWd = result.initialIncomeWithdrawalReal;
  const need = result.needReal;
  const scale = Math.max(incomeDivOnly, incomeWd, need, 1);
  const covDiv = Math.round(result.needCoverageDivOnly * 100);
  const covWd = Math.round(result.needCoverageRatio * 100);

  return (
    <div className="wd-hero" style={{ marginTop: 18 }}>
      <div className="wd-hero-head">
        <span>Dein Monatseinkommen im Ruhestand</span>
        <span className="chart-mode">heutige Kaufkraft</span>
      </div>
      <div className="wd-hero-grid">
        <IncomePillar
          title="Nur Dividenden"
          subtitle="Depot bleibt unangetastet"
          total={incomeDivOnly}
          need={need}
          scale={scale}
          coverage={covDiv}
          segments={[
            { label: "Rente", value: pension, color: PENSION_COLOR },
            { label: "Dividende", value: divOnlyDiv, color: DIVIDEND_COLOR },
          ]}
        />
        <IncomePillar
          title="Mit Entnahmestrategie"
          subtitle={params.strategy === "dynamic" ? "Dynamische Entnahme" : "4 %-Regel"}
          total={incomeWd}
          need={need}
          scale={scale}
          coverage={covWd}
          primary
          segments={[
            { label: "Rente", value: pension, color: PENSION_COLOR },
            { label: "Dividende", value: wdDiv, color: DIVIDEND_COLOR },
            { label: "Entnahme", value: wd, color: WITHDRAWAL_COLOR },
          ]}
        />
      </div>
      <div className="wd-hero-need">
        <i /> Dein monatlicher Bedarf: <strong>{fmt(need)}</strong>
        <span className="muted"> — die gestrichelte Marke im Balken, in heutiger Kaufkraft</span>
      </div>
    </div>
  );
}

function ShortfallNote({ result }: { result: WithdrawalResult }) {
  if (result.depletionAgeMedian != null || result.shortfallAgeMedian == null) return null;
  return (
    <div className="wd-warn">
      ⚠ Das Depot bleibt zwar erhalten, aber das real verfügbare Monatseinkommen (Rente + Netto-Dividende +
      Netto-Entnahme) fällt ab Alter <strong>{result.shortfallAgeMedian}</strong> dauerhaft unter deinen Bedarf — die
      dynamische Entnahme schrumpft mit dem Depotwert. „Geht nie auf null" heißt also nicht „reicht sicher".
    </div>
  );
}

function SecondaryStats({
  result,
  params,
  realView,
}: {
  result: WithdrawalResult;
  params: Params;
  realView: boolean;
}) {
  const tax = realView ? result.totalTaxReal : result.totalTaxNominal;
  const { lastsUntilLifeExpectancy: lasts, depletionAgeMedian: depletion, shortfallAgeMedian: shortfall } = result;
  let lastValue: string;
  let lastTone: Tone;
  if (lasts) {
    lastValue = `bis ${params.lifeExpectancy}+ Jahre`;
    lastTone = "green";
  } else if (depletion != null) {
    lastValue = `Depot leer mit ${depletion}`;
    lastTone = "red";
  } else if (shortfall != null) {
    lastValue = `Bedarf nur bis ${shortfall}`;
    lastTone = "gold";
  } else {
    lastValue = `bis ${params.lifeExpectancy}+ Jahre`;
    lastTone = "green";
  }
  return (
    <div className="stats" style={{ marginTop: 16 }}>
      <Stat label="Rentenlücke (heute)" value={`${fmt(result.rentenluecke)} / Mo.`} tone="gold" />
      <Stat
        label={realView ? "Depot-Entnahme z. Start (heute)" : "Depot-Entnahme z. Start (nominal)"}
        value={`${fmt(realView ? result.initialMonthlyWithdrawalReal : result.initialMonthlyWithdrawalNominal)} / Mo.`}
        tone="accent"
      />
      <Stat label={realView ? "Steuern im Ruhestand (heute)" : "Steuern im Ruhestand"} value={fmt(tax)} tone="red" />
      <Stat label="Kapital & Einkommen reicht" value={lastValue} tone={lastTone} />
    </div>
  );
}

function yTick(v: number): string {
  return v >= 1e6 ? (v / 1e6).toFixed(1) + " Mio" : (v / 1000).toFixed(0) + "K";
}

const tooltipStyle = {
  background: "var(--surface)",
  border: "1px solid var(--line)",
  borderRadius: 10,
  fontSize: 12.5,
  boxShadow: "var(--shadow-lg)",
} as const;

/** Label für eine vertikale ReferenceLine, das immer rechts der Linie steht — auch am linken Rand. */
function edgeLabel(text: string, color: string) {
  return (props: { viewBox?: { x?: number; y?: number } }) => {
    const x = (props.viewBox?.x ?? 0) + 6;
    const y = (props.viewBox?.y ?? 0) + 12;
    return (
      <text x={x} y={y} fill={color} fontSize={11} fontWeight={600} textAnchor="start">
        {text}
      </text>
    );
  };
}

/** Vermögensentwicklung im Ruhestand: "nur Dividenden" (wächst) vs. "mit Entnahme" (Abbau), als Flächen. */
function WealthChart({ result, realView }: { result: WithdrawalResult; realView: boolean }) {
  const data = useMemo(
    () =>
      result.rows.map((r) => {
        const f = realView ? r.realFactor : 1;
        return {
          age: Math.round(r.age),
          depotDivOnly: Math.round(r.depotDivOnly * f),
          depot: Math.round(r.depot * f),
        };
      }),
    [result, realView]
  );

  return (
    <div className="chart-card" style={{ marginTop: 16 }}>
      <div className="chart-lbl">
        Vermögensentwicklung im Ruhestand
        <span className="chart-mode">{realView ? "heutige Kaufkraft" : "nominal"}</span>
      </div>
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={data} margin={{ top: 8, right: 18, left: 6, bottom: 0 }}>
          <defs>
            <linearGradient id="wdDivOnlyFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--gold)" stopOpacity={0.28} />
              <stop offset="100%" stopColor="var(--gold)" stopOpacity={0.03} />
            </linearGradient>
            <linearGradient id="wdDepotFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.32} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.04} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e9f0" />
          <XAxis dataKey="age" stroke="#93a1b5" fontSize={11} minTickGap={24} tickFormatter={(a) => `${a}`} />
          <YAxis stroke="#93a1b5" fontSize={11} tickFormatter={yTick} width={56} />
          <Tooltip
            formatter={(val: number, name) => [fmt(val), String(name)]}
            labelFormatter={(a) => `Alter ${a}`}
            contentStyle={tooltipStyle}
            labelStyle={{ color: "var(--muted)", marginBottom: 4 }}
            itemStyle={{ color: "var(--text)" }}
          />
          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
          <Area
            name="Nur Dividenden (Depot)"
            type="monotone"
            dataKey="depotDivOnly"
            stroke={DIVIDEND_COLOR}
            strokeWidth={2.5}
            fill="url(#wdDivOnlyFill)"
            dot={false}
            animationDuration={500}
          />
          <Area
            name="Mit Entnahme (Depot)"
            type="monotone"
            dataKey="depot"
            stroke={WITHDRAWAL_COLOR}
            strokeWidth={2.5}
            fill="url(#wdDepotFill)"
            dot={false}
            animationDuration={500}
          />
          {result.depletionAgeMedian != null && (
            <ReferenceLine
              x={result.depletionAgeMedian}
              stroke="var(--red)"
              strokeDasharray="4 3"
              label={edgeLabel(`leer ${result.depletionAgeMedian}`, "var(--red)")}
            />
          )}
          {result.depletionAgeMedian == null && result.shortfallAgeMedian != null && (
            <ReferenceLine
              x={result.shortfallAgeMedian}
              stroke="var(--gold)"
              strokeDasharray="4 3"
              label={edgeLabel(`Bedarf↓ ${result.shortfallAgeMedian}`, "var(--gold)")}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Wie sich das "mit Entnahme"-Einkommen (netto) über die Jahre zusammensetzt, gegen den Bedarf. */
function IncomeTimelineChart({
  result,
  params,
  realView,
}: {
  result: WithdrawalResult;
  params: Params;
  realView: boolean;
}) {
  const data = useMemo(
    () =>
      result.rows.map((r) => {
        const f = realView ? r.realFactor : 1;
        return {
          age: Math.round(r.age),
          pension: Math.round(r.pension * f),
          dividend: Math.round(r.dividend * f),
          withdrawal: Math.round(r.withdrawal * f),
          need: Math.round(r.need * f),
        };
      }),
    [result, realView]
  );
  const hasDividend = data.some((d) => d.dividend > 0);

  return (
    <div className="chart-card" style={{ marginTop: 16 }}>
      <div className="chart-lbl">
        Einkommen im Zeitverlauf ({params.strategy === "dynamic" ? "dynamische Entnahme" : "4 %-Regel"})
        <span className="chart-mode">{realView ? "heutige Kaufkraft" : "nominal"}</span>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={data} margin={{ top: 8, right: 18, left: 6, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e9f0" />
          <XAxis dataKey="age" stroke="#93a1b5" fontSize={11} minTickGap={24} tickFormatter={(a) => `${a}`} />
          <YAxis stroke="#93a1b5" fontSize={11} tickFormatter={yTick} width={56} />
          <Tooltip
            formatter={(val: number, name) => [fmt(val), String(name)]}
            labelFormatter={(a) => `Alter ${a}`}
            contentStyle={tooltipStyle}
            labelStyle={{ color: "var(--muted)", marginBottom: 4 }}
            itemStyle={{ color: "var(--text)" }}
          />
          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
          <Bar name="Gesetzliche Rente" dataKey="pension" stackId="income" fill={PENSION_COLOR} animationDuration={500} />
          {hasDividend && (
            <Bar name="Netto-Dividende" dataKey="dividend" stackId="income" fill={DIVIDEND_COLOR} animationDuration={500} />
          )}
          <Bar
            name="Netto-Entnahme"
            dataKey="withdrawal"
            stackId="income"
            fill={WITHDRAWAL_COLOR}
            radius={[3, 3, 0, 0]}
            animationDuration={500}
          />
          <Line
            name="Bedarf"
            type="monotone"
            dataKey="need"
            stroke="var(--red)"
            strokeWidth={2}
            strokeDasharray="4 3"
            dot={false}
            animationDuration={500}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

function Explanation({ result, params }: { result: WithdrawalResult; params: Params }) {
  const covDiv = Math.round(result.needCoverageDivOnly * 100);
  const covWd = Math.round(result.needCoverageRatio * 100);
  return (
    <div className="wd-explain">
      <p>
        <strong>Nur Dividenden</strong> = gesetzliche Rente + Netto-Ausschüttung des unangetasteten Depots ({covDiv} %
        des Bedarfs). <strong>Mit Entnahme</strong> nimmt zusätzlich Substanz nach der{" "}
        {params.strategy === "dynamic" ? "dynamischen" : "4 %-"}Regel und deckt {covWd} %
        {covWd < 100
          ? " — erhöhe Entnahmequote, Rendite oder Startkapital, um die Lücke zu schließen."
          : " — dein Budget ist gedeckt."}
      </p>
      <p>
        Alle Auszahlungen sind nach Abgeltungssteuer (26,375 %, 30 % Teilfreistellung): Dividenden voll, Substanzentnahmen
        nur auf den Gewinnanteil. Deshalb liegt das Nettoeinkommen unter der Bruttoentnahme, sobald das Depot im Plus ist.
      </p>
    </div>
  );
}
