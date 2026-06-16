import { getJson, sendJson } from "@/lib/api-client";
import type { Job, NetBreakdown, NetDetailRequest } from "@/types";

export const fetchJobs = () => getJson<Job[]>("/career/jobs");
export const grossToNet = (grossMonthly: number, steuerklasse = "I", churchTaxRate = 0) =>
  sendJson<{ netMonthly: number }>("POST", "/career/net", { grossMonthly, steuerklasse, churchTaxRate });
export const grossToNetDetail = (req: NetDetailRequest) =>
  sendJson<NetBreakdown>("POST", "/career/net-detail", req);
