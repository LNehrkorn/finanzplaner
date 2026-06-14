// Werkzeug-Kachel der Startseite — Struktur & Stil nach dem neuen Dashboard-
// Entwurf (Glas-Karte: Info-Spalte + Visual-Spalte, Eyebrow, Segment-Control,
// hochzählende KPIs). Das Visual in der Karte ist bewusst KEIN neuer Mini-Chart,
// sondern die bereits im Projekt verwendete Illustration je Tool.

import { useState } from "react";
import { useApp, type TabId } from "@/app/provider";
import { AnimatedNumber } from "@/components/animated-number";
import { IconArrowRight, IconBriefcase, IconChart, IconFlow, IconGlobe, IconWallet } from "@/components/icons";
import { ArtCareer, ArtCashflow, ArtDepot, ArtEtf, ArtSimulation } from "./illustrations";

/* ---------- Formatierung ---------- */
const euro0 = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const fmtEur = (n: number) => euro0.format(Math.round(n));
const fmtPct = (n: number, d = 1) => n.toLocaleString("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d }) + " %";

type SubTone = "up" | "down" | "";
interface Kpi {
  label: string;
  value: string; // bereits formatiert; AnimatedNumber zählt die enthaltene Zahl hoch
  sub?: string;
  subTone?: SubTone;
}
interface Tool {
  tab: TabId;
  icon: React.ReactNode;
  art: React.ReactNode;
  name: string;
  desc: string;
  control: { label: string; options: { k: string; l: string }[] };
  init: string;
  build: (opt: string) => Kpi[];
}

/* ---------- Datengeneratoren ---------- */
function compound(monthly: number, years: number, rate: number) {
  const r = rate / 12;
  const m = years * 12;
  const fv = monthly * ((Math.pow(1 + r, m) - 1) / r);
  return { end: fv, paid: monthly * 12 * years };
}

/* ============================================================
   TOOL-DEFINITIONEN — gemappt auf bestehende Tabs & Illustrationen
   ============================================================ */
export const TOOLS: Tool[] = [
  {
    tab: "sim",
    icon: <IconChart size={20} />,
    art: <ArtSimulation />,
    name: "Vermögens-Simulation",
    desc: "Projiziere dein Vermögen über Jahrzehnte – inklusive Zinseszins, Sparrate und realistischer Marktrendite.",
    control: { label: "Sparrate / Monat", options: [{ k: "250", l: "250 €" }, { k: "500", l: "500 €" }, { k: "1000", l: "1.000 €" }] },
    init: "500",
    build(opt) {
      const c = compound(+opt, 25, 0.065);
      return [
        { label: "Endkapital", value: fmtEur(c.end), sub: "▲ steuerfrei simuliert", subTone: "up" },
        { label: "Eingezahlt", value: fmtEur(c.paid) },
        { label: "Rendite p.a.", value: "6,5 %" },
      ];
    },
  },
  {
    tab: "career",
    icon: <IconBriefcase size={20} />,
    art: <ArtCareer />,
    name: "Karriere-Planung",
    desc: "Modelliere Gehaltsstufen und Karrierepfade. Sieh, wie sich Entscheidungen über die nächsten Jahre auf dein Einkommen auswirken.",
    control: { label: "Karrierepfad", options: [{ k: "fach", l: "Fachkarriere" }, { k: "fuehrung", l: "Führung" }, { k: "gruendung", l: "Gründung" }] },
    init: "fuehrung",
    build(opt) {
      const map: Record<string, { target: number; years: number; cur: number }> = {
        fach: { target: 95000, years: 8, cur: 58000 },
        fuehrung: { target: 135000, years: 10, cur: 58000 },
        gruendung: { target: 182000, years: 7, cur: 58000 },
      };
      const d = map[opt];
      return [
        { label: "Aktuell", value: fmtEur(d.cur) },
        { label: "Zielgehalt", value: fmtEur(d.target), sub: "▲ " + Math.round((d.target / d.cur - 1) * 100) + " %", subTone: "up" },
        { label: "Zeithorizont", value: d.years + " J" },
      ];
    },
  },
  {
    tab: "cashflow",
    icon: <IconFlow size={20} />,
    art: <ArtCashflow />,
    name: "Cashflow-Analyse",
    desc: "Einnahmen gegen Ausgaben – pro Monat, Quartal oder Jahr. Erkenne deine Sparquote und wo dein Geld wirklich hinfließt.",
    control: { label: "Zeitraum", options: [{ k: "monat", l: "Monat" }, { k: "quartal", l: "Quartal" }, { k: "jahr", l: "Jahr" }] },
    init: "monat",
    build(opt) {
      const map: Record<string, { in: number; out: number; q: number }> = {
        monat: { in: 4200, out: 2980, q: 29 },
        quartal: { in: 12600, out: 9100, q: 28 },
        jahr: { in: 51400, out: 36800, q: 28 },
      };
      const d = map[opt];
      return [
        { label: "Einnahmen", value: fmtEur(d.in), sub: "▲ Zufluss", subTone: "up" },
        { label: "Ausgaben", value: fmtEur(d.out), sub: "▼ Abfluss", subTone: "down" },
        { label: "Sparquote", value: Math.round(d.q) + " %", sub: "▲ über Ziel", subTone: "up" },
      ];
    },
  },
  {
    tab: "etf",
    icon: <IconGlobe size={20} />,
    art: <ArtEtf />,
    name: "ETF-Empfehlung",
    desc: "Passende ETFs zu deinem Risikoprofil. Von defensiv-breit gestreut bis offensiv-wachstumsstark – mit Kosten und Volatilität im Blick.",
    control: { label: "Risikoprofil", options: [{ k: "def", l: "Defensiv" }, { k: "bal", l: "Ausgewogen" }, { k: "off", l: "Offensiv" }] },
    init: "bal",
    build(opt) {
      const map: Record<string, { ret: number; ter: number; vol: number }> = {
        def: { ret: 5.2, ter: 0.18, vol: 7 },
        bal: { ret: 8.1, ter: 0.2, vol: 12 },
        off: { ret: 11.4, ter: 0.35, vol: 19 },
      };
      const d = map[opt];
      return [
        { label: "Ø Rendite 5J", value: fmtPct(d.ret), sub: "▲ p.a.", subTone: "up" },
        { label: "TER", value: fmtPct(d.ter, 2) },
        { label: "Volatilität", value: Math.round(d.vol) + " %" },
      ];
    },
  },
  {
    tab: "depot",
    icon: <IconWallet size={20} />,
    art: <ArtDepot />,
    name: "Depot-Tracking",
    desc: "Dein gesamtes Depot in Echtzeit. Wertentwicklung, Allokation und Performance über jeden Zeithorizont – an einem Ort.",
    control: { label: "Zeitraum", options: [{ k: "1t", l: "1T" }, { k: "1w", l: "1W" }, { k: "1m", l: "1M" }, { k: "1j", l: "1J" }] },
    init: "1m",
    build(opt) {
      const base = 84320;
      const map: Record<string, { chg: number; abs: number }> = {
        "1t": { chg: 0.8, abs: 672 },
        "1w": { chg: 2.1, abs: 1735 },
        "1m": { chg: 4.6, abs: 3706 },
        "1j": { chg: 18.3, abs: 13040 },
      };
      const d = map[opt];
      return [
        { label: "Depotwert", value: fmtEur(base) },
        { label: "Veränderung", value: "+" + fmtEur(d.abs), sub: "▲ " + fmtPct(d.chg), subTone: "up" },
        { label: "Performance", value: "+" + fmtPct(d.chg), sub: opt.toUpperCase(), subTone: "up" },
      ];
    },
  },
];

/* ============================================================
   Karten-Komponente
   ============================================================ */
export function ToolCard({ tool }: { tool: Tool }) {
  const { setTab } = useApp();
  const [opt, setOpt] = useState(tool.init);
  const kpis = tool.build(opt);

  return (
    <div className="tool-card">
      <div className="tc-info">
        <div className="tc-head">
          <span className="tc-ico">{tool.icon}</span>
          <h2 className="tc-title">{tool.name}</h2>
        </div>
        <p className="tc-desc">{tool.desc}</p>

        <div className="tc-controls">
          <span className="tc-ctl-label">{tool.control.label}</span>
          <div className="tc-seg" role="tablist" aria-label={tool.control.label}>
            {tool.control.options.map((o) => (
              <button
                key={o.k}
                role="tab"
                aria-selected={opt === o.k}
                className={opt === o.k ? "on" : ""}
                onClick={() => setOpt(o.k)}
              >
                {o.l}
              </button>
            ))}
          </div>
        </div>

        <div className="tc-kpis">
          {kpis.map((k) => (
            <div className="tc-kpi" key={k.label}>
              <span className="tc-k-label">{k.label}</span>
              <span className="tc-k-val">
                <AnimatedNumber text={k.value} />
              </span>
              {k.sub && <span className={"tc-k-sub " + (k.subTone || "")}>{k.sub}</span>}
            </div>
          ))}
        </div>

        <button className="btn primary tc-cta" onClick={() => setTab(tool.tab)}>
          Tool öffnen
          <IconArrowRight size={15} />
        </button>
      </div>

      <div className="tc-vis">
        <div className="tc-chart" key={opt}>
          {tool.art}
        </div>
      </div>
    </div>
  );
}
