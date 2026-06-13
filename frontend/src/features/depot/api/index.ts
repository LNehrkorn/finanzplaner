import { getJson, sendJson } from "@/lib/api-client";
import type { Portfolio, PortfolioSimResult } from "@/types";

export const fetchPortfolio = () => getJson<Portfolio>("/portfolio");
export const savePortfolio = (portfolio: Portfolio) =>
  sendJson<Portfolio>("PUT", "/portfolio", portfolio);
export const simulatePortfolio = (years: number) =>
  sendJson<PortfolioSimResult>("POST", "/portfolio/simulate", { years });
