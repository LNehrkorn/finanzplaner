import { createContext, useContext, useEffect, useState } from "react";
import { fetchDefaults } from "@/features/simulation/api";
import { fetchEtfBounds } from "@/features/etf/api";
import type { EtfBounds, RegionWeight, SimpleAlloc, SimulationInput } from "@/types";

export type TabId = "home" | "sim" | "career" | "cashflow" | "etf" | "depot";
export type Theme = "light" | "dark";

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

export interface CareerState {
  jobKey: string;
  stages: CareerStage[];
  foundings: CareerFounding[];
  defaultSavingsPct: number;
  etfPct: number;
}

/** Quelle, deren Werte live in die Simulation gespiegelt werden. */
export type LinkSource = "none" | "cashflow" | "career";

// ── Budget ──
export interface BudgetItem {
  id: number;
  label: string;
  amount: number;
}

export interface BudgetState {
  incomes: BudgetItem[];
  expenses: BudgetItem[];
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

  bounds: EtfBounds | null;

  career: CareerState;
  setCareer: React.Dispatch<React.SetStateAction<CareerState>>;

  budget: BudgetState;
  setBudget: React.Dispatch<React.SetStateAction<BudgetState>>;

  etfUi: EtfUiState;
  setEtfUi: React.Dispatch<React.SetStateAction<EtfUiState>>;

  linkSource: LinkSource;
  setLinkSource: (s: LinkSource) => void;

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

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [tab, setTab] = useState<TabId>("home");
  const [theme, setTheme] = useState<Theme>(initialTheme);

  // Theme auf <html> spiegeln und persistieren.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("finext-theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  const [simInput, setSimInput] = useState<SimulationInput | null>(null);
  const [bounds, setBounds] = useState<EtfBounds | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [career, setCareer] = useState<CareerState>({
    jobKey: "fiae",
    stages: [],
    foundings: [],
    defaultSavingsPct: 20,
    etfPct: 80,
  });

  const [linkSource, setLinkSource] = useState<LinkSource>("none");

  const [budget, setBudget] = useState<BudgetState>({
    incomes: [{ id: 1, label: "Netto-Gehalt", amount: 2500 }],
    expenses: [
      { id: 2, label: "Miete / Nebenkosten", amount: 900 },
      { id: 3, label: "Lebensmittel", amount: 350 },
      { id: 4, label: "Transport", amount: 150 },
      { id: 5, label: "Versicherungen", amount: 180 },
      { id: 6, label: "Freizeit & Ausgehen", amount: 200 },
      { id: 7, label: "Sonstiges", amount: 120 },
    ],
  });

  const [etfUi, setEtfUi] = useState<EtfUiState>({
    view: "plans",
    selectedPlanId: null,
    simpleAlloc: { dev: 80, em: 15, sc: 5 },
    regions: [],
    divPref: 0,
  });

  useEffect(() => {
    Promise.all([fetchDefaults(), fetchEtfBounds()])
      .then(([defaults, b]) => {
        setSimInput({ ...defaults, etfReturn: clampReturn(defaults.etfReturn, b) });
        setBounds(b);
      })
      .catch((e) => setError(String(e)));
  }, []);

  return (
    <Ctx.Provider
      value={{ tab, setTab, theme, toggleTheme, simInput, setSimInput, bounds, career, setCareer, budget, setBudget, etfUi, setEtfUi, linkSource, setLinkSource, error }}
    >
      {children}
    </Ctx.Provider>
  );
}

let idCounter = 100;
export function nextId(): number {
  return ++idCounter;
}
