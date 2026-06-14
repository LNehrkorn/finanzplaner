// Spiegelt die Kotlin-Modelle in backend/src/main/kotlin/com/finanzplaner/

// ── Simulation ───────────────────────────────────────────────────────────────

export interface Stage {
  id: number;
  year: number;
  etfAmount: number;
  tgAmount: number;
}

export type GoalType = "target" | "purchase" | "business";
export type GoalIcon = "haus" | "auto" | "business" | "target" | "custom";

export interface Goal {
  id: number;
  name: string;
  type: GoalType;
  icon: GoalIcon;
  amount: number;
  year: number;          // Ereignisjahr (purchase/business)
  annualReturn: number;  // nur business: Firmen-Rendite % p.a.
}

export interface GoalProgress {
  id: number;
  reachedMonth: number | null;
}

export interface SimulationInput {
  netSalary: number;
  savingsRate: number;
  years: number;
  etfAmount: number;
  tgAmount: number;
  hasTg: boolean;
  hasCap: boolean;
  tgCap: number;
  afterCap: "etf" | "stop";
  etfReturn: number;
  tgRate: number;
  type: "thes" | "dist";
  divYield: number;
  reinv: "full" | "partial" | "none";
  reinvRatio: number;
  divThresh: boolean;
  divThreshMode: "full" | "sparrate";
  divThreshAmt: number;
  hasTargetWealth: boolean;
  targetWealth: number;
  stages: Stage[];
  taxEnabled: boolean;
  usePauschbetrag: boolean;
  pauschbetrag: number;
  teilfreistellung: boolean;
  vorabpauschale: boolean;
  basiszins: number;
  goals: Goal[];
}

export interface SimulationRow {
  month: number;
  yr: number;
  etf: number;
  tg: number;
  biz: number;
  inv: number;
  div: number;
  withdrawn: number;
  taxPaid: number;
  lastMonthlyDiv: number;
  lastMonthlyDivNet: number;
  tot: number;
}

export interface SimulationResult {
  rows: SimulationRow[];
  stepMonths: number;
  tgCapMonth: number | null;
  divGoalMonth: number | null;
  targetWealthMonth: number | null;
  goalProgress: GoalProgress[];
}

// ── ETF ──────────────────────────────────────────────────────────────────────

export interface Etf {
  ticker: string;
  isin: string;
  name: string;
  acc: boolean;
  ter: number;
  divY: number;
  expReturn: number;
  holdings: number;
  desc: string;
  payoutMonths: number[];
  exp: Record<string, number>;
}

export interface EtfBounds {
  minReturn: number;
  maxReturn: number;
  maxDividend: number;
}

export interface PlanPosition {
  ticker: string;
  weight: number;
}

export interface EtfPlan {
  id: string;
  name: string;
  tagline: string;
  description: string;
  riskLevel: number;
  horizonYears: number;
  positions: PlanPosition[];
}

export interface EtfAllocation {
  etf: Etf;
  alloc: number;
}

export interface ResolvedPlan {
  plan: EtfPlan;
  results: EtfAllocation[];
  blendedTer: number;
  blendedDiv: number;
  blendedReturn: number;
  regionSplit: Record<string, number>;
}

export interface SimpleAlloc {
  dev: number;
  em: number;
  sc: number;
}

export interface RegionWeight {
  key: string;
  pct: number;
}

export interface RecommendationRequest {
  mode: "simple" | "detail";
  simpleAlloc: SimpleAlloc;
  regions: RegionWeight[];
  divPref: number;
}

export interface Recommendation {
  results: EtfAllocation[];
  actual: Record<string, number>;
  target: Record<string, number>;
  blendedDiv: number;
  blendedTer: number;
  blendedReturn: number;
  empty: boolean;
}

export interface Region {
  key: string;
  code: string;
  label: string;
  mapTo: Record<string, number>;
}

export interface RegionGroup {
  label: string;
  regions: Region[];
}

export interface DisplayRegion {
  key: string;
  code: string;
  label: string;
  color: string;
  /** ISO-3166-1 numerisch (String) — matcht die TopoJSON-id; null bei Aggregaten. */
  iso?: string | null;
  /** "dev" (Industrieland) | "em" (Schwellenland). */
  group?: "dev" | "em" | null;
  /** Geografische Großregion für die kontinentale Aufschlüsselung. */
  geo?: string | null;
}

// ── Karriere ─────────────────────────────────────────────────────────────────

export interface JobLevel {
  id: string;
  label: string;
  yearStart: number;
  annualGross: number;
}

export interface Job {
  key: string;
  name: string;
  shortName: string;
  source: string;
  levels: JobLevel[];
}

// ── Depot ────────────────────────────────────────────────────────────────────

export interface Holding {
  id: string;
  name: string;
  ticker: string;
  isin: string;
  value: number;
  monthlyContribution: number;
  expReturn: number;
  divYield: number;
  acc: boolean;
  payoutMonths: number[];
}

export interface Portfolio {
  holdings: Holding[];
}

export interface PortfolioRow {
  month: number;
  yr: number;
  total: number;
  invested: number;
  dividends: number;
  values: Record<string, number>;
}

export interface CalendarPayout {
  holdingId: string;
  name: string;
  amount: number;
}

export interface CalendarMonth {
  month: number;
  total: number;
  payouts: CalendarPayout[];
}

export interface PortfolioSimResult {
  rows: PortfolioRow[];
  stepMonths: number;
  calendar: CalendarMonth[];
  annualDividends: number;
  endAnnualDividends: number;
}
