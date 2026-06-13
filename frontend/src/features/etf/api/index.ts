import { getJson, sendJson } from "@/lib/api-client";
import type {
  DisplayRegion,
  Etf,
  EtfBounds,
  Recommendation,
  RecommendationRequest,
  RegionGroup,
  ResolvedPlan,
} from "@/types";

export const fetchEtfCatalog = () => getJson<Etf[]>("/etf/catalog");
export const fetchEtfBounds = () => getJson<EtfBounds>("/etf/bounds");
export const fetchEtfPlans = () => getJson<ResolvedPlan[]>("/etf/plans");
export const fetchRegionGroups = () => getJson<RegionGroup[]>("/etf/regions");
export const fetchDisplayRegions = () => getJson<DisplayRegion[]>("/etf/display-regions");
export const recommendEtfs = (req: RecommendationRequest) =>
  sendJson<Recommendation>("POST", "/etf/recommend", req);
