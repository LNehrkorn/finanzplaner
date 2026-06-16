import { useEffect } from "react";
import { fmtFull } from "@/utils/format";
import { AnimatedNumber } from "@/components/animated-number";
import { IconLink, IconTransfer } from "@/components/icons";
import { nextId, useApp, type BudgetItem } from "@/app/provider";
import type { SimulationInput } from "@/types";

const CAT_COLORS = ["#0284c7", "#7c3aed", "#db2777", "#ea580c", "#dc2626", "#ca8a04", "#4f46e5", "#0d9488"];

function fmtPct(n: number): string {
  return n.toFixed(1).replace(".", ",") + " %";
}

export function CashflowTab() {
  const { budget, setBudget, setSimInput, setTab, linkSource, setLinkSource, linkNetToCashflow } = useApp();

  const totalInc = budget.incomes.reduce((s, i) => s + i.amount, 0);
  const totalExp = budget.expenses.reduce((s, e) => s + e.amount, 0);
  const savings = totalInc - totalExp;
  const pos = savings >= 0;
  const pct = totalInc > 0 ? (Math.abs(savings) / totalInc) * 100 : 0;

  const updateItem = (kind: "incomes" | "expenses", id: number, key: "label" | "amount", val: string) =>
    setBudget((prev) => ({
      ...prev,
      [kind]: prev[kind].map((it) =>
        it.id === id ? { ...it, [key]: key === "amount" ? Math.max(0, Number(val) || 0) : val } : it
      ),
    }));

  const removeItem = (kind: "incomes" | "expenses", id: number) =>
    setBudget((prev) => {
      if (kind === "incomes" && prev.incomes.length <= 1) return prev;
      return { ...prev, [kind]: prev[kind].filter((it) => it.id !== id) };
    });

  const addItem = (kind: "incomes" | "expenses") =>
    setBudget((prev) => ({
      ...prev,
      [kind]: [...prev[kind], { id: nextId(), label: kind === "incomes" ? "Neue Einnahme" : "Neue Ausgabe", amount: 0 }],
    }));

  function buildSim(prev: SimulationInput): SimulationInput {
    const etfAmount = Math.round(savings * 0.8);
    const tgAmt = savings - etfAmount;
    return { ...prev, netSalary: totalInc, savingsRate: savings, etfAmount, hasTg: tgAmt > 0, tgAmount: tgAmt };
  }

  function transferSavings() {
    if (savings <= 0) return;
    setSimInput((prev) => (prev ? buildSim(prev) : prev));
    setTab("sim");
  }

  // Live-Verknüpfung: Sparrate/Netto bei jeder Cashflow-Änderung in die Simulation spiegeln.
  useEffect(() => {
    if (linkSource !== "cashflow" || savings <= 0) return;
    setSimInput((prev) => (prev ? buildSim(prev) : prev));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [budget, linkSource, savings, totalInc]);

  return (
    <div>
      <div className="page-head">
        <h2>Cashflow</h2>
        <p>Einnahmen, Ausgaben und Sparrate im Überblick</p>
      </div>

      {linkNetToCashflow && (
        <div className="link-banner">
          <span className="lb-ic"><IconLink size={16} /></span>
          <div className="lb-text">
            <strong>Netto-Gehalt</strong> kommt live aus dem <strong>Brutto-Netto-Rechner</strong> (Karriere).
          </div>
          <button className="lb-jump" onClick={() => setTab("career")}>
            Rechner öffnen
          </button>
        </div>
      )}

      <div className="layout">
        <aside className="sidebar">
          <section className="panel">
            <div className="sec-title">Einnahmen</div>
            {budget.incomes.map((item) => (
              <BudgetRow
                key={item.id}
                item={item}
                linked={item.source === "netcalc"}
                onChange={(k, v) => updateItem("incomes", item.id, k, v)}
                onRemove={() => removeItem("incomes", item.id)}
              />
            ))}
            <button className="btn ghost-accent" onClick={() => addItem("incomes")}>
              + Einnahme hinzufügen
            </button>
          </section>

          <section className="panel">
            <div className="sec-title">Ausgaben</div>
            {budget.expenses.map((item) => (
              <BudgetRow
                key={item.id}
                item={item}
                onChange={(k, v) => updateItem("expenses", item.id, k, v)}
                onRemove={() => removeItem("expenses", item.id)}
              />
            ))}
            <button className="btn ghost-accent" onClick={() => addItem("expenses")}>
              + Ausgabe hinzufügen
            </button>
          </section>

          <button className="btn primary" onClick={transferSavings} disabled={savings <= 0}>
            <IconTransfer size={15} /> Sparrate in Simulation
          </button>
          <button
            className={`btn ${linkSource === "cashflow" ? "primary" : "ghost-accent"}`}
            style={{ marginTop: 8 }}
            disabled={savings <= 0 && linkSource !== "cashflow"}
            onClick={() => setLinkSource(linkSource === "cashflow" ? "none" : "cashflow")}
          >
            <IconLink size={15} /> {linkSource === "cashflow" ? "Verknüpft — trennen" : "Live mit Simulation verknüpfen"}
          </button>
          <div className="hint" style={{ textAlign: "center", marginTop: -2 }}>
            {linkSource === "cashflow"
              ? "Sparrate fließt automatisch in die Simulation."
              : "Überträgt die berechnete Sparrate — einmalig oder live."}
          </div>
        </aside>

        <main style={{ minWidth: 0 }}>
          <div className="summary-bar" style={{ marginTop: 0, marginBottom: 18 }}>
            <div className="si">
              <div className="k">Einnahmen</div>
              <div className="v" style={{ color: "var(--green)" }}><AnimatedNumber text={`${fmtFull(totalInc)}/Mo.`} /></div>
            </div>
            <span className="sep">−</span>
            <div className="si">
              <div className="k">Ausgaben</div>
              <div className="v"><AnimatedNumber text={`${fmtFull(totalExp)}/Mo.`} /></div>
            </div>
            <span className="sep">=</span>
            <div className="si">
              <div className="k">{pos ? "Sparrate" : "Defizit"}</div>
              <div className="v" style={{ color: pos ? "var(--green)" : "var(--red)" }}>
                <AnimatedNumber text={`${pos ? "" : "−"}${fmtFull(Math.abs(savings))}/Mo.`} />
              </div>
            </div>
            <div className="si" style={{ marginLeft: "auto" }}>
              <div className="k">Sparquote</div>
              <div className="v" style={{ color: pos ? "var(--gold)" : "var(--red)" }}><AnimatedNumber text={fmtPct(pos ? pct : -pct)} /></div>
            </div>
          </div>

          <div className="sankey-card">
            <div className="chart-lbl">Cashflow-Sankey</div>
            <Sankey incomes={budget.incomes} expenses={budget.expenses} />
          </div>
        </main>
      </div>
    </div>
  );
}

function BudgetRow({
  item,
  linked = false,
  onChange,
  onRemove,
}: {
  item: BudgetItem;
  linked?: boolean;
  onChange: (key: "label" | "amount", val: string) => void;
  onRemove: () => void;
}) {
  return (
    <div className="bt-row">
      <input
        type="text"
        className="text-input"
        value={item.label}
        placeholder="Bezeichnung"
        onChange={(e) => onChange("label", e.target.value)}
      />
      <div className="input-wrap">
        <input
          type="number"
          value={item.amount}
          min={0}
          step={10}
          disabled={linked}
          title={linked ? "Wird aus dem Brutto-Netto-Rechner gespeist" : undefined}
          onChange={(e) => onChange("amount", e.target.value)}
        />
        <span className="sfx">{linked ? "🔗 €/Mo." : "€/Mo."}</span>
      </div>
      <button className="icon-btn" title="Entfernen" onClick={onRemove}>
        ✕
      </button>
    </div>
  );
}

// ── Sankey-SVG (Port aus legacy/js/ui/budget-view.js) ────────────────────────

interface SankeyNode extends BudgetItem {
  ny: number;
  nh: number;
  isSavings?: boolean;
  isDeficit?: boolean;
}

function hexRgba(hex: string, a: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${a})`;
}

function ribbonPath(x0: number, t0: number, b0: number, cx: number, x1: number, t1: number, b1: number): string {
  return `M${x0},${t0} C${cx},${t0} ${cx},${t1} ${x1},${t1} L${x1},${b1} C${cx},${b1} ${cx},${b0} ${x0},${b0} Z`;
}

function Sankey({ incomes, expenses }: { incomes: BudgetItem[]; expenses: BudgetItem[] }) {
  const activeInc = incomes.filter((i) => i.amount > 0);
  const activeExp = expenses.filter((e) => e.amount > 0);

  const totalInc = activeInc.reduce((s, i) => s + i.amount, 0);
  const totalExp = activeExp.reduce((s, e) => s + e.amount, 0);
  const savings = Math.max(0, totalInc - totalExp);
  const deficit = Math.max(0, totalExp - totalInc);

  if (totalInc === 0 && totalExp === 0)
    return <div className="sankey-empty">Beträge eingeben, um das Diagramm zu sehen.</div>;

  const outputs: BudgetItem[] = [...activeExp];
  if (savings > 0) outputs.push({ id: -1, label: "Gespart", amount: savings });
  if (deficit > 0) outputs.push({ id: -2, label: "Defizit", amount: deficit });

  const W = 1000;
  const ROW_H = 56;
  const rows = Math.max(activeInc.length, outputs.length, 4);
  const H = Math.max(480, rows * ROW_H + 80);
  const PAD_L = 215, PAD_R = 215, PAD_T = 38, PAD_B = 32;
  const NW = 26, GAP = 13;

  const avH = H - PAD_T - PAD_B;
  const avW = W - PAD_L - PAD_R;
  const C1 = PAD_L;
  const C2 = PAD_L + Math.round(avW * 0.4);
  const C3 = PAD_L + Math.round(avW * 0.65);

  const outTot = totalExp + savings + deficit;
  const incGap = Math.max(0, activeInc.length - 1) * GAP;
  const incSc = (avH - incGap) / Math.max(totalInc, 1);
  const outGap = Math.max(0, outputs.length - 1) * GAP;
  const outSc = (avH - outGap) / Math.max(outTot, 1);

  const incTotH = activeInc.reduce((s, i) => s + Math.max(i.amount * incSc, 6), 0) + incGap;
  let y = PAD_T + Math.max(0, avH - incTotH) / 2;
  const incNodes: SankeyNode[] = activeInc.map((inc) => {
    const h = Math.max(inc.amount * incSc, 6);
    const n = { ...inc, ny: y, nh: h };
    y += h + GAP;
    return n;
  });

  const cY = incNodes.length ? incNodes[0].ny : PAD_T;
  const cH = incNodes.length ? incNodes[incNodes.length - 1].ny + incNodes[incNodes.length - 1].nh - cY : avH;

  const outTotH = outputs.reduce((s, o) => s + Math.max(o.amount * outSc, 6), 0) + outGap;
  y = PAD_T + Math.max(0, avH - outTotH) / 2;
  const outNodes: SankeyNode[] = outputs.map((out) => {
    const h = Math.max(out.amount * outSc, 6);
    const n: SankeyNode = { ...out, ny: y, nh: h, isSavings: out.id === -1, isDeficit: out.id === -2 };
    y += h + GAP;
    return n;
  });

  const elements: React.ReactNode[] = [];

  // Bänder: Einnahmen → Budget
  let cLY = cY;
  incNodes.forEach((inc, i) => {
    const x0 = C1 + NW, x1 = C2, cx = (x0 + x1) / 2;
    elements.push(
      <path
        key={`ribL${i}`}
        d={ribbonPath(x0, inc.ny, inc.ny + inc.nh, cx, x1, cLY, cLY + inc.nh)}
        fill="rgba(4,120,87,0.13)"
        stroke="rgba(4,120,87,0.38)"
        strokeWidth={0.6}
      />
    );
    cLY += inc.nh;
  });

  // Bänder: Budget → Ausgaben
  const cOutSc = cH / Math.max(outTot, 1);
  let cRY = cY;
  outNodes.forEach((out, i) => {
    const linkH = Math.max(out.amount * cOutSc, 3);
    const x0 = C2 + NW, x1 = C3, cx = (x0 + x1) / 2;
    let fill: string, stroke: string;
    if (out.isSavings) { fill = "rgba(22,163,74,0.16)"; stroke = "rgba(22,163,74,0.45)"; }
    else if (out.isDeficit) { fill = "rgba(220,38,38,0.16)"; stroke = "rgba(220,38,38,0.45)"; }
    else {
      const col = CAT_COLORS[i % CAT_COLORS.length];
      fill = hexRgba(col, 0.16);
      stroke = hexRgba(col, 0.42);
    }
    elements.push(
      <path
        key={`ribR${i}`}
        d={ribbonPath(x0, cRY, cRY + linkH, cx, x1, out.ny, out.ny + out.nh)}
        fill={fill}
        stroke={stroke}
        strokeWidth={0.6}
      />
    );
    const bandH = (linkH + out.nh) / 2;
    if (bandH > 20 && totalInc > 0) {
      elements.push(
        <text
          key={`pct${i}`}
          x={cx}
          y={(cRY + out.ny + out.nh) / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="rgba(21,36,59,0.5)"
          fontSize={11.5}
          fontWeight={700}
        >
          {((out.amount / totalInc) * 100).toFixed(0)}%
        </text>
      );
    }
    cRY += linkH;
  });

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      style={{ display: "block", height: "auto", minHeight: Math.round(H * 0.55) }}
      fontFamily="Inter, sans-serif"
    >
      <text x={C1 + NW / 2} y={PAD_T - 10} textAnchor="middle" fill="var(--faint)" fontSize={11} fontWeight={600}>
        EINNAHMEN
      </text>
      <text x={C3 + NW / 2} y={PAD_T - 10} textAnchor="middle" fill="var(--faint)" fontSize={11} fontWeight={600}>
        AUSGABEN
      </text>

      {elements}

      {incNodes.map((inc, i) => {
        const my = inc.ny + inc.nh / 2;
        const lx = C1 - 14;
        return (
          <g key={`in${i}`}>
            <rect x={C1} y={inc.ny} width={NW} height={inc.nh} rx={5} fill="#047857" />
            {inc.nh >= 38 ? (
              <>
                <text x={lx} y={my - 9} textAnchor="end" dominantBaseline="middle" fill="var(--muted)" fontSize={12}>{inc.label}</text>
                <text x={lx} y={my + 10} textAnchor="end" dominantBaseline="middle" fill="var(--text)" fontSize={15} fontWeight={700}>{fmtFull(inc.amount)}</text>
              </>
            ) : inc.nh >= 18 ? (
              <text x={lx} y={my} textAnchor="end" dominantBaseline="middle" fill="var(--text)" fontSize={14} fontWeight={700}>{fmtFull(inc.amount)}</text>
            ) : (
              <text x={lx} y={my} textAnchor="end" dominantBaseline="middle" fill="var(--muted)" fontSize={12}>{inc.label}</text>
            )}
          </g>
        );
      })}

      <rect x={C2} y={cY} width={NW} height={cH} rx={5} fill="#065f46" />
      {cH > 50 && (
        <text
          x={C2 + NW / 2}
          y={cY + cH / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#ffffff"
          fontSize={10}
          fontWeight={700}
          transform={`rotate(-90,${C2 + NW / 2},${cY + cH / 2})`}
        >
          BUDGET
        </text>
      )}
      <text x={C2 + NW / 2} y={cY + cH + 16} textAnchor="middle" dominantBaseline="middle" fill="var(--muted)" fontSize={12}>
        {fmtFull(totalInc)}
      </text>

      {outNodes.map((out, i) => {
        const nodeColor = out.isSavings ? "#16a34a" : out.isDeficit ? "#dc2626" : CAT_COLORS[i % CAT_COLORS.length];
        const lc = out.isSavings ? "#16a34a" : out.isDeficit ? "#dc2626" : "var(--text)";
        const my = out.ny + out.nh / 2;
        const lx = C3 + NW + 14;
        return (
          <g key={`out${i}`}>
            <rect x={C3} y={out.ny} width={NW} height={out.nh} rx={5} fill={nodeColor} />
            {out.nh >= 38 ? (
              <>
                <text x={lx} y={my - 9} textAnchor="start" dominantBaseline="middle" fill="var(--muted)" fontSize={12}>{out.label}</text>
                <text x={lx} y={my + 10} textAnchor="start" dominantBaseline="middle" fill={lc} fontSize={15} fontWeight={700}>{fmtFull(out.amount)}</text>
              </>
            ) : out.nh >= 18 ? (
              <text x={lx} y={my} textAnchor="start" dominantBaseline="middle" fill={lc} fontSize={14} fontWeight={700}>{fmtFull(out.amount)}</text>
            ) : (
              <text x={lx} y={my} textAnchor="start" dominantBaseline="middle" fill="var(--muted)" fontSize={12}>{out.label}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
