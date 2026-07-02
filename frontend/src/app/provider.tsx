import { createContext, useContext, useEffect, useState } from "react";
import { fetchDefaults } from "@/features/simulation/api";
import { fetchEtfBounds } from "@/features/etf/api";
import type { EtfBounds, RegionWeight, SimpleAlloc, SimulationInput, Steuerklasse as NetSteuerklasse } from "@/types";

export type TabId = "home" | "sim" | "career" | "netcalc" | "cashflow" | "etf" | "depot" | "withdrawal";
export type Theme = "light" | "dark";

/**
 * Abgeleitete Simulations-Ergebnisse, die der Rentenlücke-/Entnahme-Tab als
 * Vorbelegung übernimmt. Wird nach jeder Simulationsberechnung geschrieben.
 */
export interface SimSnapshot {
  endCapital: number;     // nominales Endvermögen bei Renteneintritt (€)
  yearsToRetirement: number;
  inflationRate: number;  // %
  realView: boolean;      // gewählte Ansicht (heutige Kaufkraft vs. nominal)
}

// ── Karriere ──
export interface CareerStage {
  id: number;
  yearStart: number;
  label: string;
  grossMonthly: number;
  netMonthly: number;
  savingsPct: number;
}

/** Firmengründung / Selbstständigkeit als Ereignis im Karriereverlauf. */
export interface CareerFounding {
  id: number;
  label: string;
  yearStart: number;
  amount: number;        // eingesetztes Kapital
  annualReturn: number;  // erwartete Rendite % p.a.
}

export type Steuerklasse = "I" | "III" | "IV";

export interface CareerState {
  jobKey: string;
  stages: CareerStage[];
  foundings: CareerFounding[];
  defaultSavingsPct: number;
  etfPct: number;
  steuerklasse: Steuerklasse;
  churchTaxRate: number;   // Anteil der Lohnsteuer: 0 | 0.08 | 0.09
}

/** Quelle, deren Werte live in die Simulation gespiegelt werden. */
export type LinkSource = "none" | "cashflow" | "career";

// ── Budget ──
export interface BudgetItem {
  id: number;
  label: string;
  amount: number;
  /** "netcalc": Einnahme wird live aus dem Brutto-Netto-Rechner gespeist. */
  source?: "netcalc";
}

export interface BudgetState {
  incomes: BudgetItem[];
  expenses: BudgetItem[];
}

// ── Brutto-Netto-Rechner (Karriere) ──
export interface NetCalcState {
  grossMonthly: number;
  steuerklasse: NetSteuerklasse;
  church: boolean;
  churchTaxRate: number;
  childless: boolean;
  kvZusatz: number;
  allowance: number;
  net: number; // zuletzt berechnetes Netto (monatlich); 0 bis zur ersten Berechnung
}

// ── ETF-Empfehlung (UI-Zustand) ──
export interface EtfUiState {
  view: "plans" | "simple" | "detail";
  selectedPlanId: string | null;
  simpleAlloc: SimpleAlloc;
  regions: RegionWeight[];
  divPref: number;
}

interface AppState {
  tab: TabId;
  setTab: (t: TabId) => void;

  theme: Theme;
  toggleTheme: () => void;

  simInput: SimulationInput | null;
  setSimInput: React.Dispatch<React.SetStateAction<SimulationInput | null>>;

  /** Letztes Simulations-Ergebnis als Vorbelegung für den Rentenlücke-Tab. */
  simSnapshot: SimSnapshot | null;
  setSimSnapshot: (s: SimSnapshot | null) => void;

  bounds: EtfBounds | null;

  career: CareerState;
  setCareer: React.Dispatch<React.SetStateAction<CareerState>>;

  budget: BudgetState;
  setBudget: React.Dispatch<React.SetStateAction<BudgetState>>;

  etfUi: EtfUiState;
  setEtfUi: React.Dispatch<React.SetStateAction<EtfUiState>>;

  netCalc: NetCalcState;
  setNetCalc: React.Dispatch<React.SetStateAction<NetCalcState>>;

  linkSource: LinkSource;
  setLinkSource: (s: LinkSource) => void;

  /** Live-Verknüpfung Brutto-Netto-Rechner → Cashflow (Netto-Gehalt-Einnahme). */
  linkNetToCashflow: boolean;
  setLinkNetToCashflow: (v: boolean) => void;

  error: string | null;
}

const Ctx = createContext<AppState | null>(null);

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp ausserhalb des AppProviders");
  return ctx;
}

/** Begrenzt Rendite/Dividende auf das im ETF-Universum Abbildbare. */
export function clampReturn(v: number, b: EtfBounds | null): number {
  if (!b) return v;
  return Math.min(Math.max(v, b.minReturn), b.maxReturn);
}

export function clampDividend(v: number, b: EtfBounds | null): number {
  if (!b) return v;
  return Math.min(Math.max(v, 0), b.maxDividend);
}

/** Initiales Theme: gespeicherte Wahl, sonst System-Präferenz. */
function initialTheme(): Theme {
  const saved = localStorage.getItem("finext-theme");
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// ── Persistenz: Tool-Werte überleben Tab-Wechsel und Reload ──
const LS = {
  career: "finext-career",
  budget: "finext-budget",
  etfUi: "finext-etfUi",
  netCalc: "finext-netcalc",
  linkSource: "finext-linksource",
  linkNet: "finext-linknet",
  simInput: "finext-siminput",
} as const;

// Schema-Version der persistierten Tool-Zustände. Bei BREAKING-Strukturänderungen
// hochzählen → alte Browserstände werden verworfen, statt zur Laufzeit zu brechen.
// Additive Felder brauchen kein Bump (werden über Defaults gemerged).
const SCHEMA_VERSION = "1";
const VERSION_KEY = "finext-schema-version";

// ponytail: Version-Gate statt zod-Parser pro Schema — eine Prüfung, kein Dependency.
(function migrateStorage() {
  try {
    if (localStorage.getItem(VERSION_KEY) !== SCHEMA_VERSION) {
      Object.values(LS).forEach((k) => localStorage.removeItem(k));
      localStorage.setItem(VERSION_KEY, SCHEMA_VERSION);
    }
  } catch {
    /* localStorage nicht verfügbar — Defaults greifen ohnehin */
  }
})();

function loadJSON<T>(key: string): T | null {
  try {
    const s = localStorage.getItem(key);
    return s ? (JSON.parse(s) as T) : null;
  } catch {
    return null;
  }
}

const DEFAULT_CAREER: CareerState = {
  jobKey: "fiae",
  stages: [],
  foundings: [],
  defaultSavingsPct: 20,
  etfPct: 80,
  steuerklasse: "I",
  churchTaxRate: 0,
};

const DEFAULT_BUDGET: BudgetState = {
  incomes: [{ id: 1, label: "Netto-Gehalt", amount: 2500 }],
  expenses: [
    { id: 2, label: "Miete / Nebenkosten", amount: 900 },
    { id: 3, label: "Lebensmittel", amount: 350 },
    { id: 4, label: "Transport", amount: 150 },
    { id: 5, label: "Versicherungen", amount: 180 },
    { id: 6, label: "Freizeit & Ausgehen", amount: 200 },
    { id: 7, label: "Sonstiges", amount: 120 },
  ],
};

const DEFAULT_ETFUI: EtfUiState = {
  view: "plans",
  selectedPlanId: null,
  simpleAlloc: { dev: 80, em: 15, sc: 5 },
  regions: [],
  divPref: 0,
};

const DEFAULT_NETCALC: NetCalcState = {
  grossMonthly: 4000,
  steuerklasse: "I",
  church: false,
  churchTaxRate: 0.09,
  childless: false,
  kvZusatz: 2.5,
  allowance: 0,
  net: 0,
};

// ── Routing: jeder Tab ist über eine eigene URL erreichbar ──
const TAB_PATHS: Record<TabId, string> = {
  home: "/",
  career: "/karriere",
  netcalc: "/brutto-netto",
  cashflow: "/cashflow",
  etf: "/etf-empfehlung",
  sim: "/simulation",
  withdrawal: "/rentenluecke",
  depot: "/depot",
};

const PATH_TABS: Record<string, TabId> = Object.fromEntries(
  Object.entries(TAB_PATHS).map(([tab, path]) => [path, tab as TabId])
);

function tabFromPath(path: string): TabId {
  return PATH_TABS[path.replace(/\/+$/, "") || "/"] ?? "home";
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [tab, setTabState] = useState<TabId>(() => tabFromPath(window.location.pathname));
  const [theme, setTheme] = useState<Theme>(initialTheme);

  // Tab-Wechsel als Navigation: aktualisiert State und schreibt die URL in die History.
  const setTab = (t: TabId) => {
    setTabState(t);
    const path = TAB_PATHS[t];
    if (window.location.pathname !== path) window.history.pushState({ tab: t }, "", path);
  };

  // Vor/Zurück im Browser spiegelt den aktiven Tab.
  useEffect(() => {
    const onPop = () => setTabState(tabFromPath(window.location.pathname));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Theme auf <html> spiegeln und persistieren.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("finext-theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  const [simInput, setSimInput] = useState<SimulationInput | null>(null);
  const [simSnapshot, setSimSnapshot] = useState<SimSnapshot | null>(null);
  const [bounds, setBounds] = useState<EtfBounds | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [career, setCareer] = useState<CareerState>(() => loadJSON<CareerState>(LS.career) ?? DEFAULT_CAREER);
  const [linkSource, setLinkSource] = useState<LinkSource>(() => loadJSON<LinkSource>(LS.linkSource) ?? "none");
  const [budget, setBudget] = useState<BudgetState>(() => loadJSON<BudgetState>(LS.budget) ?? DEFAULT_BUDGET);
  const [etfUi, setEtfUi] = useState<EtfUiState>(() => loadJSON<EtfUiState>(LS.etfUi) ?? DEFAULT_ETFUI);
  const [netCalc, setNetCalc] = useState<NetCalcState>(() => ({ ...DEFAULT_NETCALC, ...(loadJSON<NetCalcState>(LS.netCalc) ?? {}) }));
  const [linkNetToCashflow, setLinkNetToCashflow] = useState<boolean>(() => loadJSON<boolean>(LS.linkNet) ?? false);

  // Backend-Defaults laden; gespeicherten Simulationsstand bevorzugen (über Defaults gemerged → neue Felder bleiben gesetzt).
  // ponytail: Retry mit Backoff statt One-Shot — der Starter öffnet den Browser, bevor das Backend bereit ist;
  // ohne Retry blieben Tabs bis zum manuellen Reload kaputt. Heilt sich selbst, sobald das Backend antwortet.
  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    const attempt = (delay: number) => {
      Promise.all([fetchDefaults(), fetchEtfBounds()])
        .then(([defaults, b]) => {
          if (cancelled) return;
          const stored = loadJSON<SimulationInput>(LS.simInput);
          const base = stored
            ? { ...defaults, ...stored }
            : { ...defaults, etfReturn: clampReturn(defaults.etfReturn, b) };
          setSimInput(base);
          setBounds(b);
          setError(null);
          // ID-Zähler über alle geladenen IDs heben (Persistenz → Kollisionsschutz für nextId).
          const ids = [
            ...career.stages.map((s) => s.id),
            ...career.foundings.map((f) => f.id),
            ...budget.incomes.map((i) => i.id),
            ...budget.expenses.map((e) => e.id),
            ...(base.goals ?? []).map((g) => g.id),
            ...(base.stages ?? []).map((s) => s.id),
            ...(base.specialFlows ?? []).map((f) => f.id),
          ];
          if (ids.length) ensureIdAbove(Math.max(...ids));
        })
        .catch((e) => {
          if (cancelled) return;
          setError(`${e} — versuche erneut zu verbinden…`);
          timer = setTimeout(() => attempt(Math.min(delay * 1.5, 5000)), delay);
        });
    };

    attempt(500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  // Persistenz: jede Änderung in localStorage spiegeln.
  useEffect(() => { localStorage.setItem(LS.career, JSON.stringify(career)); }, [career]);
  useEffect(() => { localStorage.setItem(LS.budget, JSON.stringify(budget)); }, [budget]);
  useEffect(() => { localStorage.setItem(LS.etfUi, JSON.stringify(etfUi)); }, [etfUi]);
  useEffect(() => { localStorage.setItem(LS.netCalc, JSON.stringify(netCalc)); }, [netCalc]);
  useEffect(() => { localStorage.setItem(LS.linkSource, JSON.stringify(linkSource)); }, [linkSource]);
  useEffect(() => { localStorage.setItem(LS.linkNet, JSON.stringify(linkNetToCashflow)); }, [linkNetToCashflow]);
  useEffect(() => { if (simInput) localStorage.setItem(LS.simInput, JSON.stringify(simInput)); }, [simInput]);

  // Live-Verknüpfung Rechner → Cashflow: das berechnete Netto in die markierte "Netto-Gehalt"-Einnahme spiegeln.
  useEffect(() => {
    if (!linkNetToCashflow) return;
    const net = Math.round(netCalc.net);
    if (net <= 0) return;
    setBudget((prev) => {
      const hasFlag = prev.incomes.some((i) => i.source === "netcalc");
      if (hasFlag) {
        return { ...prev, incomes: prev.incomes.map((i) => (i.source === "netcalc" ? { ...i, amount: net } : i)) };
      }
      // Beim ersten Verknüpfen: passende Gehalts-Einnahme markieren, sonst die erste.
      const idx = prev.incomes.findIndex((i) => /netto|gehalt|lohn/i.test(i.label));
      const target = idx >= 0 ? idx : 0;
      return {
        ...prev,
        incomes: prev.incomes.map((i, k) => (k === target ? { ...i, amount: net, source: "netcalc" as const } : i)),
      };
    });
  }, [netCalc.net, linkNetToCashflow]);

  return (
    <Ctx.Provider
      value={{ tab, setTab, theme, toggleTheme, simInput, setSimInput, simSnapshot, setSimSnapshot, bounds, career, setCareer, budget, setBudget, etfUi, setEtfUi, netCalc, setNetCalc, linkSource, setLinkSource, linkNetToCashflow, setLinkNetToCashflow, error }}
    >
      {children}
    </Ctx.Provider>
  );
}

let idCounter = 100;
export function nextId(): number {
  return ++idCounter;
}

/** Hebt den ID-Zähler über [n], damit neue IDs nicht mit aus localStorage geladenen kollidieren. */
export function ensureIdAbove(n: number): void {
  if (Number.isFinite(n) && n >= idCounter) idCounter = Math.floor(n) + 1;
}
