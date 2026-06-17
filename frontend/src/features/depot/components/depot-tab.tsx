import { useEffect, useMemo, useRef, useState } from "react";
import {
  Area,
  ComposedChart,
  CartesianGrid,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { simulatePortfolio } from "../api";
import { fetchEtfCatalog } from "@/features/etf/api";
import { Check, NumField, RangeField } from "@/components/form-fields";
import { Stat } from "@/components/ui-elements";
import { fmt, MONTH_NAMES, rowLabel } from "@/utils/format";
import { IconCalendar, IconCheck, IconWallet } from "@/components/icons";
import type { Etf, Holding, Portfolio, PortfolioSimResult } from "@/types";

const tooltipStyle = {
  background: "#ffffff",
  border: "1px solid var(--line)",
  borderRadius: 10,
  fontSize: 12.5,
  boxShadow: "0 8px 24px rgba(21,36,59,0.12)",
};

function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}

// Depot wird rein lokal gehalten (kein Server-Speichern bis zum Login-Feature).
const DEPOT_KEY = "finext-depot";
function loadDepot(): Portfolio {
  try {
    const p = JSON.parse(localStorage.getItem(DEPOT_KEY) ?? "");
    if (p && Array.isArray(p.holdings)) return p as Portfolio;
  } catch {
    /* leer oder kaputt → leeres Depot */
  }
  return { holdings: [] };
}
function saveDepot(p: Portfolio) {
  localStorage.setItem(DEPOT_KEY, JSON.stringify(p));
}

export function DepotTab() {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [catalog, setCatalog] = useState<Etf[]>([]);
  const [years, setYears] = useState(10);
  const [sim, setSim] = useState<PortfolioSimResult | null>(null);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "dirty">("saved");
  const [error, setError] = useState<string | null>(null);
  const [pickTicker, setPickTicker] = useState("");
  const saveTimer = useRef<number>(0);
  const firstLoad = useRef(true);

  useEffect(() => {
    fetchEtfCatalog().then(setCatalog).catch((e) => setError(String(e)));
    setPortfolio(loadDepot());
  }, []);

  // Lokal speichern (debounced) + Simulation nach jeder Änderung
  useEffect(() => {
    if (!portfolio) return;
    if (firstLoad.current) {
      firstLoad.current = false;
      simulatePortfolio(portfolio, years).then(setSim).catch((e) => setError(String(e)));
      return;
    }
    setSaveState("saving");
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      saveDepot(portfolio);
      setSaveState("saved");
      simulatePortfolio(portfolio, years).then(setSim).catch((e) => setError(String(e)));
    }, 600);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portfolio]);

  // Simulation bei Horizont-Änderung
  useEffect(() => {
    if (!portfolio || firstLoad.current) return;
    const t = window.setTimeout(() => {
      simulatePortfolio(portfolio, years).then(setSim).catch((e) => setError(String(e)));
    }, 200);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [years]);

  const update = (fn: (p: Portfolio) => Portfolio) => setPortfolio((prev) => (prev ? fn(prev) : prev));

  const updateHolding = (id: string, patch: Partial<Holding>) =>
    update((p) => ({ holdings: p.holdings.map((h) => (h.id === id ? { ...h, ...patch } : h)) }));

  const addFromCatalog = (ticker: string) => {
    const etf = catalog.find((e) => e.ticker === ticker);
    if (!etf) return;
    update((p) => ({
      holdings: [
        ...p.holdings,
        {
          id: newId(),
          name: etf.name,
          ticker: etf.ticker,
          isin: etf.isin,
          value: 0,
          monthlyContribution: 0,
          expReturn: etf.expReturn,
          divYield: etf.divY,
          acc: etf.acc,
          payoutMonths: etf.payoutMonths,
        },
      ],
    }));
    setPickTicker("");
  };

  const addCustom = () =>
    update((p) => ({
      holdings: [
        ...p.holdings,
        {
          id: newId(),
          name: "Neue Position",
          ticker: "",
          isin: "",
          value: 0,
          monthlyContribution: 0,
          expReturn: 7,
          divYield: 0,
          acc: true,
          payoutMonths: [],
        },
      ],
    }));

  if (error)
    return (
      <div className="err">
        Fehler: {error}
        <br />
        Läuft das Backend auf Port 8081?
      </div>
    );
  if (!portfolio) return <div className="muted">Lade Depot…</div>;

  const totalValue = portfolio.holdings.reduce((s, h) => s + h.value, 0);
  const totalContrib = portfolio.holdings.reduce((s, h) => s + h.monthlyContribution, 0);
  const lastRow = sim?.rows[sim.rows.length - 1];

  return (
    <div>
      <div className="page-head">
        <h2>Depot</h2>
        <p>Eigenes Portfolio pflegen — Wachstum und Ausschüttungen simulieren</p>
      </div>

      <div className="layout">
        <aside className="sidebar">
          <section className="panel">
            <div className="sec-title">
              Positionen
              <span className={`save-state ${saveState === "saved" ? "saved" : "saving"}`}>
                {saveState === "saved" ? (
                  <>
                    <IconCheck size={12} /> gespeichert
                  </>
                ) : (
                  "speichert…"
                )}
              </span>
            </div>

            {portfolio.holdings.length === 0 && (
              <div className="empty-note">
                Noch keine Positionen. Füge ETFs aus dem Katalog hinzu oder lege eigene Positionen an.
              </div>
            )}

            {portfolio.holdings.map((h) => (
              <HoldingCard
                key={h.id}
                holding={h}
                onChange={(patch) => updateHolding(h.id, patch)}
                onRemove={() => update((p) => ({ holdings: p.holdings.filter((x) => x.id !== h.id) }))}
              />
            ))}

            <div className="field" style={{ marginTop: 12 }}>
              <label>Aus ETF-Katalog hinzufügen</label>
              <select className="select" value={pickTicker} onChange={(e) => addFromCatalog(e.target.value)}>
                <option value="">— ETF wählen —</option>
                {catalog.map((e) => (
                  <option key={e.ticker} value={e.ticker}>
                    {e.ticker} · {e.name}
                  </option>
                ))}
              </select>
            </div>
            <button className="btn ghost-accent" onClick={addCustom}>
              + Eigene Position anlegen
            </button>
          </section>

          <section className="panel">
            <div className="sec-title">Simulation</div>
            <RangeField
              label="Horizont"
              value={years}
              onChange={setYears}
              min={1}
              max={40}
              display={`${years} Jahre`}
            />
            {sim && sim.stepMonths < 12 && (
              <div className="hint">Chart in {sim.stepMonths === 1 ? "Monats" : "Quartals"}-Schritten</div>
            )}
          </section>
        </aside>

        <main style={{ minWidth: 0 }}>
          <div className="stats">
            <Stat label="Depotwert heute" value={fmt(totalValue)} tone="accent" />
            <Stat label="Sparrate gesamt" value={fmt(totalContrib) + " / Mo."} tone="muted" />
            <Stat label={`Depotwert in ${years} J.`} value={lastRow ? fmt(lastRow.total) : "—"} tone="green" />
            <Stat
              label="Ausschüttungen p.a. (heute)"
              value={sim ? fmt(sim.annualDividends) : "—"}
              tone="gold"
            />
            <Stat
              label={`Ausschüttungen p.a. (in ${years} J.)`}
              value={sim ? fmt(sim.endAnnualDividends) : "—"}
              tone="gold"
            />
          </div>

          {portfolio.holdings.length === 0 ? (
            <div className="etf-empty">
              <IconWallet size={40} />
              <p>Lege links deine Depot-Positionen an, um Wachstum und Dividenden zu simulieren.</p>
            </div>
          ) : (
            <>
              {sim && <GrowthChart sim={sim} />}
              {sim && <DividendCalendar sim={sim} />}
            </>
          )}

          <p className="disclaimer">
            * Vereinfachte Schätzung auf Basis deiner Rendite-/Dividenden-Annahmen je Position. Ausschüttungen werden
            entnommen (nicht reinvestiert), Steuern sind nicht berücksichtigt.
          </p>
        </main>
      </div>
    </div>
  );
}

// ── Positions-Karte ──────────────────────────────────────────────────────────

function HoldingCard({
  holding,
  onChange,
  onRemove,
}: {
  holding: Holding;
  onChange: (patch: Partial<Holding>) => void;
  onRemove: () => void;
}) {
  const togglePayoutMonth = (m: number) => {
    const set = new Set(holding.payoutMonths);
    if (set.has(m)) set.delete(m);
    else set.add(m);
    onChange({ payoutMonths: [...set].sort((a, b) => a - b) });
  };

  return (
    <div className="holding-card">
      <div className="holding-head">
        <input
          className="text-input"
          type="text"
          value={holding.name}
          placeholder="Name der Position"
          onChange={(e) => onChange({ name: e.target.value })}
        />
        <button className="icon-btn" title="Position entfernen" onClick={onRemove}>
          ✕
        </button>
      </div>
      {(holding.ticker || holding.isin) && (
        <div className="hint" style={{ marginTop: -6, marginBottom: 8 }}>
          {[holding.ticker, holding.isin].filter(Boolean).join(" · ")}
        </div>
      )}
      <div className="holding-grid">
        <NumField
          label="Aktueller Wert"
          value={holding.value}
          onChange={(v) => onChange({ value: Math.max(0, v) })}
          suffix="€"
          step={100}
        />
        <NumField
          label="Sparrate"
          value={holding.monthlyContribution}
          onChange={(v) => onChange({ monthlyContribution: Math.max(0, v) })}
          suffix="€/Mo."
          step={25}
        />
        <NumField
          label="Erw. Rendite"
          value={holding.expReturn}
          onChange={(v) => onChange({ expReturn: v })}
          suffix="% p.a."
          step={0.5}
        />
        <NumField
          label="Ausschüttung"
          value={holding.divYield}
          onChange={(v) => onChange({ divYield: Math.max(0, v) })}
          suffix="% p.a."
          step={0.1}
        />
      </div>
      <div style={{ marginTop: 4 }}>
        <Check
          label="Thesaurierend (keine Auszahlung)"
          checked={holding.acc}
          onChange={(v) => onChange({ acc: v })}
        />
      </div>
      {!holding.acc && (
        <div className="field" style={{ marginTop: 6 }}>
          <label>Auszahlungsmonate</label>
          <div className="month-chips">
            {MONTH_NAMES.map((name, i) => (
              <button
                key={name}
                type="button"
                className={holding.payoutMonths.includes(i + 1) ? "on" : ""}
                onClick={() => togglePayoutMonth(i + 1)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Wachstums-Chart ──────────────────────────────────────────────────────────

function GrowthChart({ sim }: { sim: PortfolioSimResult }) {
  const data = useMemo(
    () =>
      sim.rows.map((r) => ({
        label: rowLabel(r.month, sim.stepMonths),
        total: Math.round(r.total),
        invested: Math.round(r.invested),
        dividends: Math.round(r.dividends),
      })),
    [sim]
  );

  return (
    <div className="chart-card">
      <div className="chart-lbl">Depot-Entwicklung</div>
      <ResponsiveContainer width="100%" height={310}>
        <ComposedChart data={data} margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id="gDepot" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.32} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e9f0" />
          <XAxis dataKey="label" stroke="#93a1b5" fontSize={11} minTickGap={28} />
          <YAxis
            stroke="#93a1b5"
            fontSize={11}
            width={52}
            tickFormatter={(v: number) => (v >= 1e6 ? (v / 1e6).toFixed(1) + " Mio" : (v / 1000).toFixed(0) + "K")}
          />
          <Tooltip formatter={(v: number) => fmt(v)} contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Area
            name="Depotwert"
            type="monotone"
            dataKey="total"
            stroke="var(--accent)"
            strokeWidth={2.4}
            fill="url(#gDepot)"
            dot={false}
            animationDuration={500}
          />
          <Line
            name="Eingezahlt"
            type="monotone"
            dataKey="invested"
            stroke="#8b99ab"
            strokeWidth={1.5}
            strokeDasharray="5 4"
            dot={false}
            animationDuration={500}
          />
          <Line
            name="Ausschüttungen (kum.)"
            type="monotone"
            dataKey="dividends"
            stroke="var(--gold)"
            strokeWidth={1.6}
            dot={false}
            animationDuration={500}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── Dividenden-Kalender ──────────────────────────────────────────────────────

function DividendCalendar({ sim }: { sim: PortfolioSimResult }) {
  const hasAny = sim.calendar.some((c) => c.total > 0);

  return (
    <div className="chart-card">
      <div className="chart-lbl" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <IconCalendar size={14} /> Auszahlungs-Kalender (Basis: aktuelle Depotwerte)
      </div>
      {!hasAny ? (
        <div className="empty-note">
          Keine Ausschüttungen — pflege bei ausschüttenden Positionen Dividendenrendite und Auszahlungsmonate.
        </div>
      ) : (
        <div className="cal-grid">
          {sim.calendar.map((c, i) => (
            <div className={`cal-month ${c.total > 0 ? "has" : ""}`} key={c.month} style={{ animationDelay: `${i * 0.03}s` }}>
              <div className="cm-name">{MONTH_NAMES[c.month - 1]}</div>
              <div className="cm-total" style={{ color: c.total > 0 ? "var(--gold)" : "var(--faint)" }}>
                {c.total > 0 ? fmt(c.total) : "—"}
              </div>
              {c.payouts.map((p) => (
                <div className="cm-payout" key={p.holdingId} title={`${p.name}: ${fmt(p.amount)}`}>
                  {p.name}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
