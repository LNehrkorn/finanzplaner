import { getJson, sendJson } from "@/lib/api-client";
import type { Job } from "@/types";

export const fetchJobs = () => getJson<Job[]>("/career/jobs");
export const grossToNet = (grossMonthly: number) =>
  sendJson<{ netMonthly: number }>("POST", "/career/net", { grossMonthly });
