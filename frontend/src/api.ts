import type {
  DisplayRegion,
  Etf,
  EtfBounds,
  Job,
  Portfolio,
  PortfolioSimResult,
  Recommendation,
  RecommendationRequest,
  RegionGroup,
  ResolvedPlan,
  SimulationInput,
  SimulationResult,
} from "./types";

// Im Dev leitet der Vite-Proxy "/api" an das Spring-Boot-Backend (Port 8081) weiter.
const BASE = "/api";

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`GET ${path} fehlgeschlagen: ${res.status}`);
  return res.json();
}

async function sendJson<T>(method: "POST" | "PUT", path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${path} fehlgeschlagen: ${res.status}`);
  return res.json();
}

// ── Simulation ──
export const fetchDefaults = () => getJson<SimulationInput>("/simulation/defaults");
export const calcSimulation = (input: SimulationInput) =>
  sendJson<SimulationResult>("POST", "/simulation/calc", input);

// ── ETF ──
export const fetchEtfCatalog = () => getJson<Etf[]>("/etf/catalog");
export const fetchEtfBounds = () => getJson<EtfBounds>("/etf/bounds");
export const fetchEtfPlans = () => getJson<ResolvedPlan[]>("/etf/plans");
export const fetchRegionGroups = () => getJson<RegionGroup[]>("/etf/regions");
export const fetchDisplayRegions = () => getJson<DisplayRegion[]>("/etf/display-regions");
export const recommendEtfs = (req: RecommendationRequest) =>
  sendJson<Recommendation>("POST", "/etf/recommend", req);

// ── Karriere ──
export const fetchJobs = () => getJson<Job[]>("/career/jobs");
export const grossToNet = (grossMonthly: number) =>
  sendJson<{ netMonthly: number }>("POST", "/career/net", { grossMonthly });

// ── Depot ──
export const fetchPortfolio = () => getJson<Portfolio>("/portfolio");
export const savePortfolio = (portfolio: Portfolio) =>
  sendJson<Portfolio>("PUT", "/portfolio", portfolio);
export const simulatePortfolio = (years: number) =>
  sendJson<PortfolioSimResult>("POST", "/portfolio/simulate", { years });
