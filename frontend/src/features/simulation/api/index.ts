import { getJson, sendJson } from "@/lib/api-client";
import type { SimulationInput, SimulationResult } from "@/types";

export const fetchDefaults = () => getJson<SimulationInput>("/simulation/defaults");
export const calcSimulation = (input: SimulationInput) =>
  sendJson<SimulationResult>("POST", "/simulation/calc", input);
