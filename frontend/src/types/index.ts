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

export type SpecialFlowIcon = "erbe" | "bonus" | "haus" | "auto" | "custom";

export interface SpecialFlow {
  id: number;
  name: string;
  amount: number;          // > 0 Zufluss (Erbe/Bonus), < 0 Abfluss (Anschaffung)
  year: number;            // Startjahr
  month: number;           // Monat im Jahr 0..11
  recurring: boolean;      // einmalig oder wiederkehrend
  intervalMonths: number;  // Wiederholungsabstand (nur recurring)
  icon: SpecialFlowIcon;
}

export type GrantType = "fixedAmount" | "percentOfGross";
export type GrantFrequency = "once" | "monthly" | "yearly";

export interface EmployeeStockPlan {
  grantType: GrantType;
  grantValue: number;            // € je Event (fixed) oder % vom Jahresbrutto (percent)
  grantFrequency: GrantFrequency;
  vestingMonths: number;         // MVP: vorhanden, ungenutzt
  sellIntervalMonths: number;    // 0 = sofort bei Zuteilung
  sellPercentPerEvent: number;   // 0..100
  allocPortfolioPct: number;     // Summe der drei Anteile = 100
  allocTagesgeldPct: number;
  allocPayoutPct: number;
  employerMatchEnabled: boolean;
  employerMatchPercent: number;
  employerMatchCapAnnual: number | null;
  expReturn: number;
}

export interface SimulationInput {
  netSalary: number;
  grossSalary: number;           // Brutto/Monat — nur für die Steuer der Mitarbeiteraktien
  savingsRate: number;
  startCapital: number;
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
  inflationRate: number;
  specialFlows: SpecialFlow[];
  montecarlo: boolean;
  returnStdDev: number;
  employeeStock: EmployeeStockPlan | null;
}

export interface SimBandPoint {
  month: number;
  p10: number;
  p50: number;
  p90: number;
}

export interface SimulationRow {
  month: number;
  yr: number;
  etf: number;
  tg: number;
  biz: number;
  stock: number;
  inv: number;
  div: number;
  withdrawn: number;
  taxPaid: number;
  lastMonthlyDiv: number;
  lastMonthlyDivNet: number;
  tot: number;
  realFactor: number;
}

export interface SimulationResult {
  rows: SimulationRow[];
  stepMonths: number;
  tgCapMonth: number | null;
  divGoalMonth: number | null;
  targetWealthMonth: number | null;
  goalProgress: GoalProgress[];
  bands: SimBandPoint[];
}

// ── Entnahmephase ──────────────────────────────────────────────────────────────

export type WithdrawalStrategy = "fixed4pct" | "dynamic";

export interface WithdrawalInput {
  startCapital: number;
  yearsToRetirement: number;
  retirementAge: number;
  lifeExpectancy: number;
  strategy: WithdrawalStrategy;
  withdrawalRate: number;
  expectedReturn: number;
  returnVolatility: number;
  inflationRate: number;
  statutoryPension: number;
  dividendYield: number;
  monthlyNeed: number;
}

export interface WithdrawalRow {
  month: number;
  yr: number;
  age: number;
  depot: number;
  depotLow: number;
  depotHigh: number;
  depotDivOnly: number;
  withdrawal: number;
  pension: number;
  dividend: number;
  divOnlyDividend: number;
  need: number;
  tax: number;
  realFactor: number;
}

export interface WithdrawalResult {
  rows: WithdrawalRow[];
  stepMonths: number;
  rentenluecke: number;
  initialMonthlyWithdrawalNominal: number;
  initialMonthlyWithdrawalReal: number;
  initialIncomeDivOnlyNominal: number;
  initialIncomeDivOnlyReal: number;
  initialIncomeWithdrawalNominal: number;
  initialIncomeWithdrawalReal: number;
  initialPensionNominal: number;
  initialPensionReal: number;
  initialDividendNominal: number;
  initialDividendReal: number;
  initialDivOnlyDividendNominal: number;
  initialDivOnlyDividendReal: number;
  needNominal: number;
  needReal: number;
  depletionAgeMedian: number | null;
  depletionAgeWorst: number | null;
  depletionAgeBest: number | null;
  depletionAgeDivOnly: number | null;
  shortfallAgeMedian: number | null;
  shortfallAgeWorst: number | null;
  shortfallAgeBest: number | null;
  lastsUntilLifeExpectancy: boolean;
  needCoverageRatio: number;
  needCoverageDivOnly: number;
  totalTaxNominal: number;
  totalTaxReal: number;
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

export type Steuerklasse = "I" | "II" | "III" | "IV" | "V" | "VI";

export interface NetDetailRequest {
  grossMonthly: number;
  steuerklasse: Steuerklasse;
  church: boolean;
  churchTaxRate: number;       // 0.08 | 0.09
  childless: boolean;
  kvZusatzbeitrag: number;     // voller Zusatzbeitrag in % p.a.
  taxFreeAllowance: number;    // steuerfreie Zuschüsse €/Monat
}

export interface NetBreakdown {
  gross: number;
  rv: number;
  av: number;
  kv: number;
  pv: number;
  socialTotal: number;
  lohnsteuer: number;
  churchTax: number;
  taxTotal: number;
  allowance: number;
  net: number;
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
