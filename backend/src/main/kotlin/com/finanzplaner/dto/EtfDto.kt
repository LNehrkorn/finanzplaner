package com.finanzplaner.dto

import com.finanzplaner.model.Etf
import com.finanzplaner.model.EtfPlan

/** Plan inkl. aufgeloester ETFs und gemischter Kennzahlen. */
data class ResolvedPlan(
    val plan: EtfPlan,
    val results: List<EtfAllocation>,
    val blendedTer: Double,
    val blendedDiv: Double,
    val blendedReturn: Double,
    val regionSplit: Map<String, Double>,
)

data class EtfAllocation(val etf: Etf, val alloc: Int)

/** Im ETF-Universum abbildbare Grenzen fuer Simulator-Regler. */
data class EtfBounds(
    val minReturn: Double,
    val maxReturn: Double,
    val maxDividend: Double,
)

data class RecommendationRequest(
    val mode: String = "simple",                  // "simple" | "detail"
    val simpleAlloc: SimpleAlloc = SimpleAlloc(),
    val regions: List<RegionWeight> = emptyList(),
    val divPref: Double = 0.0,
)

data class SimpleAlloc(val dev: Double = 80.0, val em: Double = 15.0, val sc: Double = 5.0)

data class RegionWeight(val key: String, val pct: Double)

data class Recommendation(
    val results: List<EtfAllocation>,
    val actual: Map<String, Double>,
    val target: Map<String, Double>,
    val blendedDiv: Double,
    val blendedTer: Double,
    val blendedReturn: Double,
    val empty: Boolean = false,
)
