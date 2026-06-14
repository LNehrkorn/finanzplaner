import { useEffect, useMemo, useRef, useState } from "react";
import { fetchDisplayRegions, fetchEtfPlans, fetchRegionGroups, recommendEtfs } from "../api";
import { PlanProjection } from "./plan-projection";
import { PortfolioWorldMap } from "./world-map";
import { CountryBreakdown } from "./country-breakdown";
import { RangeField } from "@/components/form-fields";
import { RiskDots } from "@/components/ui-elements";
import { AnimatedNumber } from "@/components/animated-number";
import { MONTH_NAMES } from "@/utils/format";
import { FlagBadge, IconBarChart, IconInfo, IconTransfer } from "@/components/icons";
import { clampDividend, clampReturn, useApp } from "@/app/provider";
import type { DisplayRegion, EtfAllocation, Recommendation, RegionGroup, ResolvedPlan } from "@/types";

/** Gewichtete Anzahl der über einen Plan abgebildeten Einzelwerte. */
function countEinzelwerte(results: EtfAllocation[]): number {
  return Math.round(results.reduce((s, { etf, alloc }) => s + (etf.holdings * alloc) / 100, 0));
}

const intDe = (n: number) => n.toLocaleString("de-DE");

export function EtfTab() {
  const { etfUi, setEtfUi, bounds, setSimInput, setTab } = useApp();
  const [plans, setPlans] = useState<ResolvedPlan[]>([]);
  const [displayRegions, setDisplayRegions] = useState<DisplayRegion[]>([]);
  const [regionGroups, setRegionGroups] = useState<RegionGroup[]>([]);
  const [reco, setReco] = useState<Recommendation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recoTimer = useRef<number>(0);

  useEffect(() => {
    Promise.all([fetchEtfPlans(), fetchDisplayRegions(), fetchRegionGroups()])
      .then(([p, d, g]) => {
        setPlans(p);
        setDisplayRegions(d);
        setRegionGroups(g);
      })
      .catch((e) => setError(String(e)));
  }, []);

  // Empfehlung bei Eingabe-Änderung neu berechnen (debounced)
  useEffect(() => {
    if (etfUi.view === "plans") return;
    window.clearTimeout(recoTimer.current);
    recoTimer.current = window.setTimeout(() => {
      recommendEtfs({
        mode: etfUi.view === "simple" ? "simple" : "detail",
        simpleAlloc: etfUi.simpleAlloc,
        regions: etfUi.regions,
        divPref: etfUi.divPref,
      })
        .then(setReco)
        .catch((e) => setError(String(e)));
    }, 180);
  }, [etfUi]);

  const selectedPlan = plans.find((p) => p.plan.id === etfUi.selectedPlanId) ?? null;

  /** Plan- oder Empfehlungs-Kennzahlen in die Simulation übernehmen. */
  function applyToSim(blendedReturn: number, blendedDiv: number) {
    setSimInput((prev) =>
      prev
        ? {
            ...prev,
            etfReturn: clampReturn(Math.round(blendedReturn * 2) / 2, bounds),
            type: blendedDiv >= 0.5 ? "dist" : "thes",
            divYield: clampDividend(Math.round(blendedDiv * 10) / 10, bounds),
          }
        : prev
    );
    setTab("sim");
  }

  if (error) return <div className="err">Fehler: {error}</div>;

  return (
    <div>
      <div className="page-head">
        <h2>ETF-Empfehlung</h2>
        <p>In Deutschland verfügbare UCITS-ETFs — wähle einen Plan oder stelle deine Wunsch-Aufteilung selbst zusammen</p>
      </div>

      <div className="layout">
        <aside className="sidebar">
          <section className="panel">
            <div className="sec-title">Modus</div>
            <div className="tg mode-tg">
              {(
                [
                  { v: "plans", l: "Pläne" },
                  { v: "simple", l: "Einfach" },
                  { v: "detail", l: "Detailliert" },
                ] as const
              ).map((m) => (
                <button
                  key={m.v}
                  type="button"
                  className={etfUi.view === m.v ? "on" : ""}
                  onClick={() => setEtfUi((p) => ({ ...p, view: m.v }))}
                >
                  {m.l}
                </button>
              ))}
            </div>
          </section>

          {etfUi.view === "simple" && <SimpleSidebar />}
          {etfUi.view === "detail" && <DetailSidebar regionGroups={regionGroups} />}
          {etfUi.view !== "plans" && <DivPrefPanel />}

          <div className="note-box">
            <IconInfo size={15} />
            <span>
              Empfehlungen basieren auf rund 70 realen, an deutschen Börsen gehandelten, sparplanfähigen UCITS-ETFs.
              Alle Angaben sind Näherungswerte — keine Anlageberatung.
            </span>
          </div>
        </aside>

        <main style={{ minWidth: 0 }}>
          {etfUi.view === "plans" &&
            (selectedPlan ? (
              <PlanDetail
                resolved={selectedPlan}
                displayRegions={displayRegions}
                onBack={() => setEtfUi((p) => ({ ...p, selectedPlanId: null }))}
                onApply={() => applyToSim(selectedPlan.blendedReturn, selectedPlan.blendedDiv)}
              />
            ) : (
              <div className="plan-grid">
                {plans.map((p) => (
                  <button
                    key={p.plan.id}
                    className="plan-card"
                    onClick={() => setEtfUi((prev) => ({ ...prev, selectedPlanId: p.plan.id }))}
                  >
                    <h3 className="plan-name">{p.plan.name}</h3>
                    <div className="plan-tagline">{p.plan.tagline}</div>
                    <div className="plan-desc">{p.plan.description}</div>
                    <div className="plan-meta">
                      <span>
                        Rendite <b>~{p.blendedReturn.toFixed(1).replace(".", ",")} %</b>
                      </span>
                      <span>
                        Div. <b>{p.blendedDiv > 0 ? `~${p.blendedDiv.toFixed(1).replace(".", ",")} %` : "—"}</b>
                      </span>
                      <span>
                        TER <b>{p.blendedTer.toFixed(2).replace(".", ",")} %</b>
                      </span>
                      <RiskDots level={p.plan.riskLevel} />
                    </div>
                    <div className="plan-foot">
                      <span className="chip">
                        <b>{p.plan.positions.length}</b> ETF{p.plan.positions.length > 1 ? "s" : ""}
                      </span>
                      <span className="chip">
                        ~<b>{intDe(countEinzelwerte(p.results))}</b> Einzelwerte
                      </span>
                      <span className="chip ghost">{p.plan.horizonYears}+ Jahre</span>
                    </div>
                  </button>
                ))}
              </div>
            ))}

          {etfUi.view !== "plans" &&
            (reco && !reco.empty && reco.results.length > 0 ? (
              <>
                <PortfolioPanel
                  exposure={reco.actual}
                  displayRegions={displayRegions}
                  einzelwerte={countEinzelwerte(reco.results)}
                  title="Geografische Verteilung deiner Empfehlung"
                />
                <RegionCompare target={reco.target} actual={reco.actual} displayRegions={displayRegions} />
                <EtfCards results={reco.results} />
                <div className="ptf-summary">
                  <div>
                    <div className="k">Ø TER (gewichtet)</div>
                    <div className="v" style={{ color: "var(--accent)" }}><AnimatedNumber text={`${reco.blendedTer.toFixed(2).replace(".", ",")} % p.a.`} /></div>
                  </div>
                  <div>
                    <div className="k">Erwartete Rendite</div>
                    <div className="v" style={{ color: "var(--text)" }}><AnimatedNumber text={`~${reco.blendedReturn.toFixed(1).replace(".", ",")} % p.a.`} /></div>
                  </div>
                  <div>
                    <div className="k">Erwartete Dividende</div>
                    <div className="v" style={{ color: "var(--green)" }}>
                      <AnimatedNumber text={reco.blendedDiv > 0 ? reco.blendedDiv.toFixed(1).replace(".", ",") + " % p.a." : "Thesaurierend"} />
                    </div>
                  </div>
                  <div>
                    <div className="k">Anzahl ETFs</div>
                    <div className="v"><AnimatedNumber text={String(reco.results.length)} /></div>
                  </div>
                  <button className="btn primary sm" style={{ marginLeft: "auto", alignSelf: "center" }} onClick={() => applyToSim(reco.blendedReturn, reco.blendedDiv)}>
                    <IconTransfer size={13} /> In Simulation
                  </button>
                </div>
              </>
            ) : (
              <div className="etf-empty">
                <IconBarChart size={40} />
                <p>
                  {reco?.empty
                    ? "Keine passenden ETFs für diese Kombination gefunden."
                    : "Stelle deine gewünschte Regionengewichtung ein, um passende ETF-Empfehlungen zu erhalten."}
                </p>
              </div>
            ))}
        </main>
      </div>
    </div>
  );
}

// ── Plan-Detail (Herzstück) ──────────────────────────────────────────────────

function PlanDetail({
  resolved,
  displayRegions,
  onBack,
  onApply,
}: {
  resolved: ResolvedPlan;
  displayRegions: DisplayRegion[];
  onBack: () => void;
  onApply: () => void;
}) {
  const { plan } = resolved;
  const einzelwerte = countEinzelwerte(resolved.results);

  return (
    <div>
      <div className="info-bar">
        <span>
          <button className="btn sm" onClick={onBack} style={{ marginRight: 12 }}>
            ← Alle Pläne
          </button>
          <strong>{plan.name}</strong> · {plan.tagline}
        </span>
        <span className="src">
          Risiko <RiskDots level={plan.riskLevel} /> · Horizont {plan.horizonYears}+ Jahre
        </span>
      </div>

      <div className="plan-hero">
        <div className="ph-chart">
          <PlanProjection annualReturn={resolved.blendedReturn} horizonYears={plan.horizonYears} />
        </div>
        <div className="ph-stats">
          <PlanStat k="Erwartete Rendite" v={`~${resolved.blendedReturn.toFixed(1).replace(".", ",")} %`} sub="p.a." tone="var(--text)" />
          <PlanStat
            k="Dividende"
            v={resolved.blendedDiv > 0 ? `~${resolved.blendedDiv.toFixed(1).replace(".", ",")} %` : "Thesaur."}
            sub={resolved.blendedDiv > 0 ? "p.a." : "—"}
            tone="var(--green)"
          />
          <PlanStat k="Ø TER" v={`${resolved.blendedTer.toFixed(2).replace(".", ",")} %`} sub="p.a." tone="var(--accent)" />
          <PlanStat k="Abgebildete Einzelwerte" v={`~${intDe(einzelwerte)}`} sub={`aus ${resolved.results.length} ETF${resolved.results.length > 1 ? "s" : ""}`} tone="var(--text)" />
          <button className="btn primary sm ph-apply" onClick={onApply}>
            <IconTransfer size={13} /> Rendite &amp; Dividende in Simulation
          </button>
        </div>
      </div>

      <PortfolioPanel
        exposure={resolved.regionSplit}
        displayRegions={displayRegions}
        einzelwerte={einzelwerte}
        title="Geografische Verteilung des Portfolios"
      />

      <div className="sec-head">Enthaltene ETFs</div>
      <EtfCards results={resolved.results} />
    </div>
  );
}

function PlanStat({ k, v, sub, tone }: { k: string; v: string; sub: string; tone: string }) {
  return (
    <div className="plan-stat">
      <div className="ps-k">{k}</div>
      <div className="ps-v" style={{ color: tone }}>
        <AnimatedNumber text={v} /> <span className="ps-sub">{sub}</span>
      </div>
    </div>
  );
}

// ── Portfolio-Panel: Weltkarte + Länder-/Regionen-Aufschlüsselung ─────────────

function PortfolioPanel({
  exposure,
  displayRegions,
  einzelwerte,
  title,
}: {
  exposure: Record<string, number>;
  displayRegions: DisplayRegion[];
  einzelwerte: number;
  title: string;
}) {
  return (
    <div className="portfolio-panel">
      <div className="pp-bar">
        <div className="rc-title" style={{ margin: 0 }}>{title}</div>
        <span className="pp-count">
          <IconBarChart size={13} /> ~{intDe(einzelwerte)} abgebildete Einzelwerte
        </span>
      </div>
      <PortfolioWorldMap exposure={exposure} displayRegions={displayRegions} />
      <CountryBreakdown exposure={exposure} displayRegions={displayRegions} />
    </div>
  );
}

// ── ETF-Karten ───────────────────────────────────────────────────────────────

function EtfCards({ results }: { results: EtfAllocation[] }) {
  return (
    <div className="etf-cards-grid">
      {results.map(({ etf, alloc }, i) => (
        <div className="etf-card" key={etf.ticker} style={{ animationDelay: `${i * 0.05}s` }}>
          <div className="etf-card-top">
            <div className="etf-name">{etf.name}</div>
            <div className="etf-alloc">{alloc}%</div>
          </div>
          <div className="etf-sub">
            <span className="etf-isin">{etf.isin}</span>
            <span className="etf-dot">·</span>
            <span className="etf-holdings">{intDe(etf.holdings)} Einzelwerte</span>
          </div>
          <div className="etf-meta">
            <span className="pill">
              <span className="pl">TER</span>
              <span className="pv">{etf.ter.toFixed(2).replace(".", ",")}%</span>
            </span>
            <span className="pill">
              <span className="pl">Div.</span>
              <span className="pv" style={{ color: etf.divY > 0 ? "var(--green)" : "var(--accent)" }}>
                {etf.divY > 0 ? etf.divY.toFixed(1).replace(".", ",") + "%" : "—"}
              </span>
            </span>
            <span className="pill">
              <span className="pl">Rendite</span>
              <span className="pv">~{etf.expReturn.toFixed(1).replace(".", ",")}%</span>
            </span>
            <span className={`badge ${etf.acc ? "acc" : "dist"}`}>{etf.acc ? "Thesaurierend" : "Ausschüttend"}</span>
          </div>
          <div className="etf-desc">{etf.desc}</div>
          {!etf.acc && etf.payoutMonths.length > 0 && (
            <>
              <div className="payout-row" title={`Ausschüttung: ${etf.payoutMonths.map((m) => MONTH_NAMES[m - 1]).join(", ")}`}>
                {Array.from({ length: 12 }, (_, m) => (
                  <i key={m} className={etf.payoutMonths.includes(m + 1) ? "on" : ""} />
                ))}
              </div>
              <div className="hint" style={{ marginTop: 4 }}>
                Zahlt: {etf.payoutMonths.map((m) => MONTH_NAMES[m - 1]).join(", ")}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

// ── Ziel/Ist-Vergleich (nur im Empfehlungs-Modus) ────────────────────────────

function RegionCompare({
  target,
  actual,
  displayRegions,
}: {
  target: Record<string, number>;
  actual: Record<string, number> | null;
  displayRegions: DisplayRegion[];
}) {
  const relevant = useMemo(() => {
    const keys = new Set<string>();
    Object.entries(target).forEach(([k, v]) => v > 0.005 && keys.add(k));
    if (actual) Object.entries(actual).forEach(([k, v]) => v > 0.005 && keys.add(k));
    return displayRegions.filter((r) => keys.has(r.key));
  }, [target, actual, displayRegions]);

  if (relevant.length === 0) return null;

  return (
    <div className="region-compare">
      <div className="rc-title">
        Ziel vs. tatsächliche Gewichtung
        {actual && (
          <div className="rc-legend">
            <span className="it">
              <span className="rc-dot" style={{ background: "var(--muted)", opacity: 0.4 }} /> Ziel
            </span>
            <span className="it">
              <span className="rc-dot" style={{ background: "var(--accent)" }} /> Tatsächlich
            </span>
          </div>
        )}
      </div>
      {relevant.map((r) => {
        const tgt = (target[r.key] || 0) * 100;
        const act = actual ? (actual[r.key] || 0) * 100 : null;
        const maxV = Math.max(tgt, act ?? 0, 0.1);
        const diff = act !== null ? act - tgt : null;
        return (
          <div className="rc-row" key={r.key}>
            <div className="rc-label">
              <FlagBadge code={r.code} /> {r.label}
            </div>
            <div>
              <div className="rc-track">
                <div
                  className="rc-fill"
                  style={{ width: `${(tgt / maxV) * 100}%`, background: r.color, opacity: actual ? 0.35 : 1 }}
                />
              </div>
              {act !== null && (
                <div className="rc-track">
                  <div className="rc-fill" style={{ width: `${(act / maxV) * 100}%`, background: r.color }} />
                </div>
              )}
            </div>
            {diff !== null ? (
              <span className={`rc-diff ${Math.abs(diff) < 0.8 ? "neu" : diff > 0 ? "pos" : "neg"}`}>
                {Math.abs(diff) < 0.5 ? "≈ 0%" : (diff > 0 ? "+" : "") + diff.toFixed(1).replace(".", ",") + "%"}
              </span>
            ) : (
              <span className="rc-diff neu">{tgt.toFixed(1).replace(".", ",")}%</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Einfach-Modus Sidebar ────────────────────────────────────────────────────

function SimpleSidebar() {
  const { etfUi, setEtfUi } = useApp();
  const { dev, em, sc } = etfUi.simpleAlloc;
  const total = dev + em + sc;

  const setAlloc = (key: "dev" | "em" | "sc", v: number) =>
    setEtfUi((p) => ({ ...p, simpleAlloc: { ...p.simpleAlloc, [key]: Math.max(0, v) } }));

  const normalize = () => {
    if (total === 0) return;
    const nDev = Math.round((dev * 100) / total);
    const nEm = Math.round((em * 100) / total);
    setEtfUi((p) => ({ ...p, simpleAlloc: { dev: nDev, em: nEm, sc: 100 - nDev - nEm } }));
  };

  const rows: { key: "dev" | "em" | "sc"; code: string; label: string; value: number }[] = [
    { key: "dev", code: "globe", label: "Industrieländer", value: dev },
    { key: "em", code: "globe", label: "Schwellenländer", value: em },
    { key: "sc", code: "chart", label: "Small Caps", value: sc },
  ];

  return (
    <section className="panel">
      <div className="sec-title">Aufteilung</div>
      {rows.map((r) => (
        <div className="region-item" key={r.key}>
          <FlagBadge code={r.code} />
          <span className="ri-label">{r.label}</span>
          <input type="number" value={r.value} min={0} max={100} step={5} onChange={(e) => setAlloc(r.key, Number(e.target.value) || 0)} />
          <span className="pct">%</span>
        </div>
      ))}
      <TotalBar total={total} onNormalize={normalize} />
    </section>
  );
}

// ── Detail-Modus Sidebar ─────────────────────────────────────────────────────

function DetailSidebar({ regionGroups }: { regionGroups: RegionGroup[] }) {
  const { etfUi, setEtfUi } = useApp();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setPickerOpen(false);
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  const total = etfUi.regions.reduce((s, r) => s + r.pct, 0);
  const byKey = useMemo(() => {
    const m = new Map<string, { code: string; label: string }>();
    regionGroups.forEach((g) => g.regions.forEach((r) => m.set(r.key, { code: r.code, label: r.label })));
    return m;
  }, [regionGroups]);

  const addRegion = (key: string) => {
    setEtfUi((p) => {
      if (p.regions.some((r) => r.key === key)) return p;
      const rem = 100 - p.regions.reduce((s, r) => s + r.pct, 0);
      return { ...p, regions: [...p.regions, { key, pct: Math.max(5, Math.min(rem, 20)) }] };
    });
    setPickerOpen(false);
  };

  const normalize = () => {
    setEtfUi((p) => {
      const t = p.regions.reduce((s, r) => s + r.pct, 0);
      if (t === 0) return p;
      const regions = p.regions.map((r) => ({ ...r, pct: Math.round((r.pct * 100) / t) }));
      const diff = 100 - regions.reduce((s, r) => s + r.pct, 0);
      if (diff !== 0 && regions.length > 0) regions[0] = { ...regions[0], pct: regions[0].pct + diff };
      return { ...p, regions };
    });
  };

  const q = search.toLowerCase().trim();

  return (
    <section className={`panel${pickerOpen ? " panel-elevated" : ""}`}>
      <div className="sec-title">Regionen</div>
      {etfUi.regions.length === 0 ? (
        <div className="empty-note">Noch keine Regionen hinzugefügt.</div>
      ) : (
        etfUi.regions.map((r) => {
          const def = byKey.get(r.key);
          return (
            <div className="region-item" key={r.key}>
              <FlagBadge code={def?.code ?? "globe"} />
              <span className="ri-label">{def?.label ?? r.key}</span>
              <input
                type="number"
                value={r.pct}
                min={1}
                max={100}
                onChange={(e) =>
                  setEtfUi((p) => ({
                    ...p,
                    regions: p.regions.map((x) => (x.key === r.key ? { ...x, pct: Math.max(1, Number(e.target.value) || 0) } : x)),
                  }))
                }
              />
              <span className="pct">%</span>
              <button
                className="icon-btn"
                title="Entfernen"
                onClick={() => setEtfUi((p) => ({ ...p, regions: p.regions.filter((x) => x.key !== r.key) }))}
              >
                ✕
              </button>
            </div>
          );
        })
      )}

      <TotalBar total={total} onNormalize={normalize} restHint />

      <div className="region-picker-wrap" ref={wrapRef} style={{ marginTop: 12 }}>
        <button className="btn ghost-accent" onClick={() => setPickerOpen(!pickerOpen)}>
          + Region hinzufügen
        </button>
        {pickerOpen && (
          <div className="region-picker">
            <input
              type="text"
              className="rp-search"
              placeholder="Suchen…"
              value={search}
              autoFocus
              onChange={(e) => setSearch(e.target.value)}
            />
            {regionGroups.map((g) => {
              const visible = g.regions.filter((r) => !q || r.label.toLowerCase().includes(q));
              if (visible.length === 0) return null;
              return (
                <div key={g.label}>
                  <span className="rp-group-label">{g.label}</span>
                  {visible.map((r) => (
                    <div
                      key={r.key}
                      className={`rp-option ${etfUi.regions.some((x) => x.key === r.key) ? "disabled" : ""}`}
                      onClick={() => addRegion(r.key)}
                    >
                      <FlagBadge code={r.code} />
                      <span>{r.label}</span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function TotalBar({ total, onNormalize, restHint }: { total: number; onNormalize: () => void; restHint?: boolean }) {
  const color = total > 100 ? "var(--red)" : total === 100 ? "var(--green)" : "var(--accent)";
  return (
    <div className="total-bar">
      <div className="tb-track">
        <div className="tb-fill" style={{ width: `${Math.min(total, 100)}%`, background: color }} />
      </div>
      <div className="tb-labels">
        <span style={{ color, fontWeight: 700 }}>
          {total > 100
            ? `Gesamt: ${total}% (zu viel)`
            : total === 100
              ? "Gesamt: 100% ✓"
              : restHint
                ? `${total}% — Rest als Industrieländer`
                : `Gesamt: ${total}%`}
        </span>
        <button className="btn sm" onClick={onNormalize}>
          = 100%
        </button>
      </div>
    </div>
  );
}

// ── Dividendenpräferenz ──────────────────────────────────────────────────────

function DivPrefPanel() {
  const { etfUi, setEtfUi, bounds } = useApp();
  const max = bounds?.maxDividend ?? 5;

  const label =
    etfUi.divPref === 0
      ? "Thesaurierend (0%)"
      : etfUi.divPref < 1.5
        ? `Niedrig (${etfUi.divPref.toLocaleString("de-DE")}%)`
        : etfUi.divPref < 3
          ? `Moderat (${etfUi.divPref.toLocaleString("de-DE")}%)`
          : `Hoch (${etfUi.divPref.toLocaleString("de-DE")}%)`;

  return (
    <section className="panel">
      <div className="sec-title">Dividendenpräferenz</div>
      <RangeField
        value={etfUi.divPref}
        onChange={(v) => setEtfUi((p) => ({ ...p, divPref: Math.min(v, max) }))}
        min={0}
        max={max}
        step={0.5}
        display={label}
      />
      <div className="hint">
        Max. {max.toLocaleString("de-DE")} % — mehr ist mit ETF-Portfolios nicht nachhaltig abbildbar.
      </div>
    </section>
  );
}
