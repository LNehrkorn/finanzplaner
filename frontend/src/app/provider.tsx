import { createContext, useContext, useEffect, useState } from "react";
import { fetchDefaults } from "@/features/simulation/api";
import { fetchEtfBounds } from "@/features/etf/api";
import type { EtfBounds, RegionWeight, SimpleAlloc, SimulationInput } from "@/types";

export type TabId = "home" | "sim" | "career" | "cashflow" | "etf" | "depot";

// ── Karriere ──
export interface CareerStage {
  id: number;
  yearStart: number;
  label: string;
  grossMonthly: number;
  netMonthly: number;
  savingsPct: number;
}

export interface CareerState {
  jobKey: string;
  stages: CareerStage[];
  defaultSavingsPct: number;
  etfPct: number;
}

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

  simInput: SimulationInput | null;
  setSimInput: React.Dispatch<React.SetStateAction<SimulationInput | null>>;

  bounds: EtfBounds | null;

  career: CareerState;
  setCareer: React.Dispatch<React.SetStateAction<CareerState>>;

  budget: BudgetState;
  setBudget: React.Dispatch<React.SetStateAction<BudgetState>>;

  etfUi: EtfUiState;
  setEtfUi: React.Dispatch<React.SetStateAction<EtfUiState>>;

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

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [tab, setTab] = useState<TabId>("home");
  const [simInput, setSimInput] = useState<SimulationInput | null>(null);
  const [bounds, setBounds] = useState<EtfBounds | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [career, setCareer] = useState<CareerState>({
    jobKey: "fiae",
    stages: [],
    defaultSavingsPct: 20,
    etfPct: 80,
  });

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
      value={{ tab, setTab, simInput, setSimInput, bounds, career, setCareer, budget, setBudget, etfUi, setEtfUi, error }}
    >
      {children}
    </Ctx.Provider>
  );
}

let idCounter = 100;
export function nextId(): number {
  return ++idCounter;
}
