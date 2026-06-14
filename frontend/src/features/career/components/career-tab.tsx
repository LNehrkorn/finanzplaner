import { useEffect, useRef, useState } from "react";
import { fetchJobs, grossToNet } from "../api";
import { NumField } from "@/components/form-fields";
import { fmt } from "@/utils/format";
import { IconArrowRight, IconLink, IconRocket, IconTransfer } from "@/components/icons";
import { nextId, useApp, type CareerStage } from "@/app/provider";
import type { Goal, Job, SimulationInput } from "@/types";

export function CareerTab() {
  const { career, setCareer, setSimInput, setTab, linkSource, setLinkSource } = useApp();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState<string | null>(null);
  const netTimers = useRef<Record<number, number>>({});

  useEffect(() => {
    fetchJobs().then(setJobs).catch((e) => setError(String(e)));
  }, []);

  // Beim ersten Laden Stufen aus dem Standard-Beruf initialisieren
  useEffect(() => {
    if (jobs.length === 0 || career.stages.length > 0) return;
    initFromJob(career.jobKey, jobs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobs]);

  const job = jobs.find((j) => j.key === career.jobKey) ?? null;

  function initFromJob(jobKey: string, jobList: Job[] = jobs) {
    const j = jobList.find((x) => x.key === jobKey);
    setCareer((prev) => ({
      ...prev,
      jobKey,
      stages: j
        ? j.levels.map((level) => ({
            id: nextId(),
            yearStart: level.yearStart,
            label: level.label,
            grossMonthly: Math.round(level.annualGross / 12),
            netMonthly: (level as Job["levels"][number] & { netMonthly?: number }).netMonthly ?? 0,
            savingsPct: prev.defaultSavingsPct,
          }))
        : [],
    }));
  }

  function addStage() {
    setCareer((prev) => {
      const last = prev.stages[prev.stages.length - 1];
      const grossMonthly = last ? last.grossMonthly + 500 : 3000;
      const stage: CareerStage = {
        id: nextId(),
        yearStart: last ? Math.min(last.yearStart + 5, 45) : 0,
        label: "Neue Stufe",
        grossMonthly,
        netMonthly: Math.round(grossMonthly * 0.65),
        savingsPct: prev.defaultSavingsPct,
      };
      refreshNet(stage.id, grossMonthly);
      return { ...prev, stages: [...prev.stages, stage] };
    });
  }

  function updateStage(id: number, key: keyof CareerStage, val: string | number) {
    setCareer((prev) => ({
      ...prev,
      stages: prev.stages
        .map((s) => {
          if (s.id !== id) return s;
          if (key === "grossMonthly") {
            const gross = Math.max(0, Number(val) || 0);
            refreshNet(id, gross);
            return { ...s, grossMonthly: gross };
          }
          if (key === "yearStart") return { ...s, yearStart: Math.min(Math.max(0, Number(val) || 0), 49) };
          if (key === "savingsPct") return { ...s, savingsPct: Math.min(Math.max(0, Number(val) || 0), 100) };
          if (key === "label") return { ...s, label: String(val) };
          return s;
        })
        .sort((a, b) => a.yearStart - b.yearStart),
    }));
  }

  /** Netto via Backend nachladen (debounced pro Stufe). */
  function refreshNet(id: number, gross: number) {
    window.clearTimeout(netTimers.current[id]);
    netTimers.current[id] = window.setTimeout(() => {
      grossToNet(gross)
        .then(({ netMonthly }) =>
          setCareer((prev) => ({
            ...prev,
            stages: prev.stages.map((s) => (s.id === id ? { ...s, netMonthly } : s)),
          }))
        )
        .catch(() => undefined);
    }, 250);
  }

  // Gründungen → business-Goals; vorhandene Sim-Ziele/-Käufe bleiben erhalten.
  function foundingGoals(prev: SimulationInput): Goal[] {
    const fromFoundings: Goal[] = career.foundings.map((f) => ({
      id: f.id,
      name: f.label || "Gründung",
      type: "business",
      icon: "business",
      amount: f.amount,
      year: f.yearStart,
      annualReturn: f.annualReturn,
    }));
    const others = (prev.goals ?? []).filter((g) => g.type !== "business");
    return [...others, ...fromFoundings];
  }

  function buildSim(prev: SimulationInput): SimulationInput {
    const goals = foundingGoals(prev);
    const sorted = [...career.stages].sort((a, b) => a.yearStart - b.yearStart);
    if (sorted.length === 0) return { ...prev, goals };
    const withAmounts = sorted.map((s) => {
      const savingsAmt = Math.round((s.netMonthly * s.savingsPct) / 100);
      const etfAmt = Math.round((savingsAmt * career.etfPct) / 100);
      return { ...s, savingsAmt, etfAmt, tgAmt: savingsAmt - etfAmt };
    });
    const first = withAmounts[0];
    return {
      ...prev,
      netSalary: first.netMonthly,
      savingsRate: first.savingsAmt,
      etfAmount: first.etfAmt,
      hasTg: first.tgAmt > 0,
      tgAmount: first.tgAmt,
      stages: withAmounts.slice(1).map((s, i) => ({
        id: i + 1,
        year: s.yearStart,
        etfAmount: s.etfAmt,
        tgAmount: s.tgAmt,
      })),
      goals,
    };
  }

  function transferToSim() {
    if (career.stages.length === 0 && career.foundings.length === 0) return;
    setSimInput((prev) => (prev ? buildSim(prev) : prev));
    setTab("sim");
  }

  // Live-Verknüpfung: bei jeder Karriere-Änderung die Simulation spiegeln.
  useEffect(() => {
    if (linkSource !== "career") return;
    setSimInput((prev) => (prev ? buildSim(prev) : prev));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [career, linkSource]);

  const addFounding = () =>
    setCareer((p) => ({
      ...p,
      foundings: [...p.foundings, { id: nextId(), label: "Gründung", yearStart: 5, amount: 30000, annualReturn: 12 }],
    }));
  const updateFounding = (id: number, key: "label" | "yearStart" | "amount" | "annualReturn", val: string | number) =>
    setCareer((p) => ({
      ...p,
      foundings: p.foundings.map((f) => {
        if (f.id !== id) return f;
        if (key === "label") return { ...f, label: String(val) };
        if (key === "yearStart") return { ...f, yearStart: Math.min(Math.max(0, Number(val) || 0), 49) };
        return { ...f, [key]: Math.max(0, Number(val) || 0) };
      }),
    }));
  const removeFounding = (id: number) =>
    setCareer((p) => ({ ...p, foundings: p.foundings.filter((f) => f.id !== id) }));

  const sorted = [...career.stages].sort((a, b) => a.yearStart - b.yearStart);
  const tgPct = 100 - career.etfPct;

  if (error) return <div className="err">Fehler: {error}</div>;

  return (
    <div>
      <div className="page-head">
        <h2>Karriere</h2>
        <p>Gehaltsstufen modellieren und als Sparraten in die Simulation übernehmen</p>
      </div>

      <div className="layout">
        <aside className="sidebar">
          <section className="panel">
            <div className="sec-title">Beruf</div>
            <div className="field">
              <label>Berufsfeld</label>
              <select className="select" value={career.jobKey} onChange={(e) => initFromJob(e.target.value)}>
                {jobs.map((j) => (
                  <option key={j.key} value={j.key}>
                    {j.name}
                  </option>
                ))}
                <option value="custom">Individuell (leere Vorlage)</option>
              </select>
            </div>
          </section>

          <section className="panel">
            <div className="sec-title">Standard-Einstellungen</div>
            <NumField
              label="Sparquote (Standard)"
              value={career.defaultSavingsPct}
              onChange={(v) => setCareer((p) => ({ ...p, defaultSavingsPct: Math.min(Math.max(0, v), 100) }))}
              suffix="%"
              step={5}
              hint="Für alle neuen Karrierestufen"
            />
            <NumField
              label="ETF-Anteil der Sparrate"
              value={career.etfPct}
              onChange={(v) => setCareer((p) => ({ ...p, etfPct: Math.min(Math.max(0, v), 100) }))}
              suffix="%"
              step={5}
              hint={tgPct > 0 ? `Restliche ${tgPct} % → Tagesgeld` : "Gesamte Sparrate → ETF"}
            />
          </section>

          <section className="panel">
            <div className="sec-title">Karrierestufen</div>
            <button className="btn ghost-accent" onClick={addStage}>
              + Karrierestufe hinzufügen
            </button>
          </section>

          <section className="panel">
            <div className="sec-title">Gründung / Selbstständigkeit</div>
            {career.foundings.length === 0 ? (
              <div className="hint" style={{ marginBottom: 10 }}>
                Optional: Kapital für eine Firmengründung. Es wird dem Ersparten entnommen und wächst mit
                eigener Rendite weiter.
              </div>
            ) : (
              career.foundings.map((f) => (
                <div className="founding-row" key={f.id}>
                  <div className="founding-head">
                    <span className="founding-ic"><IconRocket size={15} /></span>
                    <input
                      className="text-input"
                      value={f.label}
                      placeholder="Bezeichnung"
                      onChange={(e) => updateFounding(f.id, "label", e.target.value)}
                    />
                    <button className="icon-btn" title="Entfernen" onClick={() => removeFounding(f.id)}>✕</button>
                  </div>
                  <NumField
                    label="Ab Jahr"
                    value={f.yearStart}
                    onChange={(v) => updateFounding(f.id, "yearStart", v)}
                    step={1}
                  />
                  <NumField
                    label="Kapitaleinsatz"
                    value={f.amount}
                    onChange={(v) => updateFounding(f.id, "amount", v)}
                    suffix="€"
                    step={1000}
                  />
                  <NumField
                    label="Erwartete Rendite"
                    value={f.annualReturn}
                    onChange={(v) => updateFounding(f.id, "annualReturn", v)}
                    suffix="% p.a."
                    step={1}
                  />
                </div>
              ))
            )}
            <button className="btn ghost-accent" onClick={addFounding}>
              <IconRocket size={14} /> Gründung hinzufügen
            </button>
          </section>

          <button className="btn primary" onClick={transferToSim}>
            <IconTransfer size={15} /> In Simulation übertragen
          </button>
          <button
            className={`btn ${linkSource === "career" ? "primary" : "ghost-accent"}`}
            style={{ marginTop: 8 }}
            onClick={() => setLinkSource(linkSource === "career" ? "none" : "career")}
          >
            <IconLink size={15} /> {linkSource === "career" ? "Verknüpft — trennen" : "Live mit Simulation verknüpfen"}
          </button>
          <div className="hint" style={{ textAlign: "center", marginTop: -2 }}>
            {linkSource === "career"
              ? "Änderungen fließen automatisch in die Simulation."
              : "Überträgt Stufen & Gründungen — einmalig oder live verknüpft."}
          </div>
        </aside>

        <main style={{ minWidth: 0 }}>
          <div className="info-bar">
            <span>{job ? `Karriereplan: ${job.name}` : "Karriereplan (individuell)"}</span>
            <span className="src">{job?.source ?? ""}</span>
          </div>

          {sorted.length === 0 ? (
            <div className="etf-empty">Keine Karrierestufen — Beruf wählen oder Stufe hinzufügen.</div>
          ) : (
            <div className="career-flow">
              {sorted.map((stage, i) => {
                const savingsAmt = Math.round((stage.netMonthly * stage.savingsPct) / 100);
                const etfAmt = Math.round((savingsAmt * career.etfPct) / 100);
                const tgAmt = savingsAmt - etfAmt;
                const next = sorted[i + 1];
                const duration = next
                  ? `${next.yearStart - stage.yearStart} ${next.yearStart - stage.yearStart === 1 ? "Jahr" : "Jahre"}`
                  : "und weiter";
                return (
                  <div className="cf-node-outer" key={stage.id} style={{ animationDelay: `${i * 0.05}s` }}>
                    <div className="cf-node">
                      <div className="cf-head">
                        <span className="cf-year">
                          Ab Jahr
                          <input
                            type="number"
                            value={stage.yearStart}
                            min={0}
                            max={49}
                            onChange={(e) => updateStage(stage.id, "yearStart", e.target.value)}
                          />
                        </span>
                        <button
                          className="icon-btn"
                          title="Stufe löschen"
                          onClick={() => setCareer((p) => ({ ...p, stages: p.stages.filter((s) => s.id !== stage.id) }))}
                        >
                          ✕
                        </button>
                      </div>

                      <input
                        className="cf-label"
                        type="text"
                        value={stage.label}
                        placeholder="Bezeichnung"
                        onChange={(e) => updateStage(stage.id, "label", e.target.value)}
                      />

                      <div className="cf-row">
                        <span className="cf-lbl">Brutto/Mo.</span>
                        <div className="input-wrap" style={{ flex: 1 }}>
                          <input
                            type="number"
                            value={stage.grossMonthly}
                            min={0}
                            step={100}
                            onChange={(e) => updateStage(stage.id, "grossMonthly", e.target.value)}
                          />
                          <span className="sfx">€</span>
                        </div>
                      </div>
                      <div className="cf-row">
                        <span className="cf-lbl">Netto/Mo.</span>
                        <span className="cf-net">{fmt(stage.netMonthly)}</span>
                        <span className="cf-net-sub">~Steuerkl. I</span>
                      </div>

                      <div className="cf-row" style={{ marginTop: 9 }}>
                        <span className="cf-lbl">Sparquote</span>
                        <div className="input-wrap" style={{ width: 76 }}>
                          <input
                            type="number"
                            value={stage.savingsPct}
                            min={0}
                            max={100}
                            step={5}
                            onChange={(e) => updateStage(stage.id, "savingsPct", e.target.value)}
                          />
                          <span className="sfx">%</span>
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text)" }}>{fmt(savingsAmt)}/Mo.</span>
                      </div>
                      <div className="cf-alloc">
                        <span className="etf">ETF {fmt(etfAmt)}</span>
                        {tgAmt > 0 && <span className="tgx">TG {fmt(tgAmt)}</span>}
                      </div>

                      <div className="cf-duration">{duration}</div>
                    </div>
                    {i < sorted.length - 1 && (
                      <div className="cf-arrow">
                        <IconArrowRight size={16} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {sorted.length > 0 && <CareerSummary sorted={sorted} />}
        </main>
      </div>
    </div>
  );
}

function CareerSummary({ sorted }: { sorted: CareerStage[] }) {
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const firstSav = Math.round((first.netMonthly * first.savingsPct) / 100);
  const lastSav = Math.round((last.netMonthly * last.savingsPct) / 100);

  return (
    <div className="summary-bar">
      <div className="si">
        <div className="k">Einstieg Netto</div>
        <div className="v" style={{ color: "var(--accent)" }}>{fmt(first.netMonthly)}/Mo.</div>
      </div>
      <div className="si">
        <div className="k">Endstufe Netto</div>
        <div className="v" style={{ color: "var(--green)" }}>{fmt(last.netMonthly)}/Mo.</div>
      </div>
      <div className="si">
        <div className="k">Sparrate (Start)</div>
        <div className="v">{fmt(firstSav)}/Mo.</div>
      </div>
      <div className="si">
        <div className="k">Sparrate (Ende)</div>
        <div className="v" style={{ color: "var(--gold)" }}>{fmt(lastSav)}/Mo.</div>
      </div>
      <div className="si">
        <div className="k">Karrierestufen</div>
        <div className="v">{sorted.length}</div>
      </div>
    </div>
  );
}
