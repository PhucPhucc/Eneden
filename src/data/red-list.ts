import type { RedListStatus } from "@/types/region";

/** Most to least threatened, for sorting. */
export const RED_LIST_SEVERITY: readonly RedListStatus[] = [
  "EX",
  "EW",
  "CR",
  "EN",
  "VU",
  "NT",
  "LC",
];

/** Statuses the site features as at risk (critically endangered to near threatened). */
export const AT_RISK_STATUSES: readonly RedListStatus[] = [
  "CR",
  "EN",
  "VU",
  "NT",
];
