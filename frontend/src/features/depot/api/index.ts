import { sendJson } from "@/lib/api-client";
import type { Portfolio, PortfolioSimResult } from "@/types";

// Depot lebt im Browser (localStorage); zur Simulation wird es mitgeschickt.
export const simulatePortfolio = (portfolio: Portfolio, years: number) =>
  sendJson<PortfolioSimResult>("POST", "/portfolio/simulate", { years, holdings: portfolio.holdings });
