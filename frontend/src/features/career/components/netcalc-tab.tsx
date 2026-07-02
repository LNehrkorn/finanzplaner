import { useEffect, useRef, useState } from "react";
import { grossToNetDetail } from "../api";
import { Check, NumField, Toggle } from "@/components/form-fields";
import { fmt } from "@/utils/format";
import { IconArrowRight, IconLink } from "@/components/icons";
import { useApp, type NetCalcState } from "@/app/provider";
import type { NetBreakdown, Steuerklasse as NetSteuerklasse } from "@/types";

export function NetCalcTab() {
  return (
    <div>
      <div className="page-head">
        <h2>Brutto-Netto</h2>
        <p>Vom Bruttolohn zur Netto-Auszahlung — optional live in den Cashflow übernehmen</p>
      </div>
      <NetCalculator />
    </div>
  );
}

// ── Ausführlicher Brutto-Netto-Rechner ────────────────────────────────────────

const STEUERKLASSEN: { value: NetSteuerklasse; label: string }[] = [
  { value: "I", label: "I — ledig" },
  { value: "II", label: "II — alleinerziehend" },
  { value: "III", label: "III — verheiratet, höheres Einkommen" },
  { value: "IV", label: "IV — verheiratet, beide ähnlich" },
  { value: "V", label: "V — verheiratet, geringeres Einkommen" },
  { value: "VI", label: "VI — Zweitjob" },
];

function NetCalculator() {
  const { netCalc: nc, setNetCalc, linkNetToCashflow, setLinkNetToCashflow, setBudget, setTab } = useApp();
  const [bd, setBd] = useState<NetBreakdown | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const set = <K extends keyof NetCalcState>(key: K, val: NetCalcState[K]) =>
    setNetCalc((p) => ({ ...p, [key]: val }));

  useEffect(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      grossToNetDetail({
        grossMonthly: nc.grossMonthly,
        steuerklasse: nc.steuerklasse,
        church: nc.church,
        churchTaxRate: nc.churchTaxRate,
        childless: nc.childless,
        kvZusatzbeitrag: nc.kvZusatz,
        taxFreeAllowance: nc.allowance,
      })
        .then((b) => {
          setBd(b);
          setNetCalc((p) => ({ ...p, net: b.net })); // Netto teilen (Cashflow-Verknüpfung)
        })
        .catch(() => setBd(null));
    }, 220);
    return () => window.clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nc.grossMonthly, nc.steuerklasse, nc.church, nc.churchTaxRate, nc.childless, nc.kvZusatz, nc.allowance]);

  // Cashflow-Verknüpfung umschalten; beim Trennen die Markierung der Einnahme entfernen.
  const toggleCashflowLink = () => {
    const next = !linkNetToCashflow;
    setLinkNetToCashflow(next);
    if (!next) {
      setBudget((prev) => ({
        ...prev,
        incomes: prev.incomes.map((i) => (i.source === "netcalc" ? { ...i, source: undefined } : i)),
      }));
    }
  };

  const netQuote = bd && bd.gross > 0 ? Math.round((bd.net / bd.gross) * 100) : null;

  type RowKind = "sub" | "minus" | "plus" | "result";
  const Row = ({ label, m, kind = "minus" }: { label: string; m: number | null; kind?: RowKind }) => {
    const sign = kind === "minus" ? "−" : kind === "plus" ? "+" : "";
    const color =
      kind === "result" ? "var(--green)" : kind === "plus" ? "var(--green)" : kind === "minus" ? "var(--red)" : "var(--text)";
    return (
      <div className={`nc-row ${kind === "result" ? "nc-result" : ""} ${kind === "sub" ? "nc-sub" : ""}`}>
        <span className="nc-lbl">{label}</span>
        <span className="nc-val" style={{ color }}>{m != null ? `${sign}${fmt(m)}` : "…"}</span>
        <span className="nc-val nc-year" style={{ color }}>{m != null ? `${sign}${fmt(m * 12)}` : "…"}</span>
      </div>
    );
  };

  return (
    <section className="panel netcalc">
      <div className="sec-title">Brutto-Netto-Rechner</div>

      <div className="netcalc-inputs">
        <NumField
          label="Brutto / Monat"
          value={nc.grossMonthly}
          onChange={(v) => set("grossMonthly", Math.max(0, v))}
          suffix="€"
          step={100}
        />
        <NumField
          label="Brutto / Jahr"
          value={Math.round(nc.grossMonthly * 12)}
          onChange={(v) => set("grossMonthly", Math.max(0, v / 12))}
          suffix="€"
          step={1000}
        />
        <div className="field">
          <label>Steuerklasse</label>
          <select className="select" value={nc.steuerklasse} onChange={(e) => set("steuerklasse", e.target.value as NetSteuerklasse)}>
            {STEUERKLASSEN.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
        <NumField
          label="KV-Zusatzbeitrag"
          value={nc.kvZusatz}
          onChange={(v) => set("kvZusatz", Math.max(0, v))}
          suffix="% p.a."
          step={0.1}
          hint="Kassenindividuell — du trägst die Hälfte"
        />
        <NumField
          label="Steuerfreie Zuschüsse"
          value={nc.allowance}
          onChange={(v) => set("allowance", Math.max(0, v))}
          suffix="€ / Monat"
          step={10}
          hint="z. B. Sachbezug, Fahrtkosten, VWL — direkt aufs Netto"
        />
        <div className="field netcalc-checks">
          <Check label="Kinderlos (Pflege-Zuschlag)" checked={nc.childless} onChange={(v) => set("childless", v)} />
          <Check label="Kirchensteuer" checked={nc.church} onChange={(v) => set("church", v)} />
          {nc.church && (
            <Toggle
              options={[
                { value: "0.09", label: "9 % (meiste Länder)" },
                { value: "0.08", label: "8 % (BY, BW)" },
              ]}
              value={String(nc.churchTaxRate) as "0.09" | "0.08"}
              onChange={(v) => set("churchTaxRate", Number(v))}
            />
          )}
        </div>
      </div>

      <div className="netcalc-table">
        <div className="nc-row nc-head">
          <span className="nc-lbl">Position</span>
          <span className="nc-val">pro Monat</span>
          <span className="nc-val nc-year">pro Jahr</span>
        </div>
        <Row label="Bruttolohn" m={bd?.gross ?? null} kind="sub" />
        <Row label="Rentenversicherung" m={bd ? bd.rv : null} />
        <Row label="Arbeitslosenversicherung" m={bd ? bd.av : null} />
        <Row label="Krankenversicherung" m={bd ? bd.kv : null} />
        <Row label="Pflegeversicherung" m={bd ? bd.pv : null} />
        <Row label="Sozialabgaben gesamt" m={bd ? bd.socialTotal : null} kind="sub" />
        <Row label="Lohnsteuer (inkl. Soli)" m={bd ? bd.lohnsteuer : null} />
        {bd && bd.churchTax > 0 && <Row label="Kirchensteuer" m={bd.churchTax} />}
        {bd && bd.allowance > 0 && <Row label="Steuerfreie Zuschüsse" m={bd.allowance} kind="plus" />}
        <Row label="Netto-Auszahlung" m={bd ? bd.net : null} kind="result" />
      </div>

      <div className="netcalc-link">
        <button
          className={`btn ${linkNetToCashflow ? "primary" : "ghost-accent"}`}
          onClick={toggleCashflowLink}
        >
          <IconLink size={15} />
          {linkNetToCashflow ? "Mit Cashflow verknüpft — trennen" : "Netto live in Cashflow übernehmen"}
        </button>
        {linkNetToCashflow && (
          <button className="btn ghost-accent" onClick={() => setTab("cashflow")}>
            <IconArrowRight size={14} /> Cashflow öffnen
          </button>
        )}
      </div>

      <div className="hint netcalc-foot">
        {linkNetToCashflow
          ? "Das Netto erscheint live als Netto-Gehalt im Cashflow und aktualisiert sich automatisch. "
          : ""}
        {netQuote != null ? `Netto-Quote ${netQuote} % · ` : ""}
        Vereinfachte Schätzung (Steuerklasse {nc.steuerklasse}, BBG &amp; Beitragssätze 2025). Lohnsteuer je Steuerklasse genähert.
      </div>
    </section>
  );
}
