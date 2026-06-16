import { sendJson } from "@/lib/api-client";
import type { WithdrawalInput, WithdrawalResult } from "@/types";

export const calcWithdrawal = (input: WithdrawalInput) =>
  sendJson<WithdrawalResult>("POST", "/withdrawal/calc", input);
