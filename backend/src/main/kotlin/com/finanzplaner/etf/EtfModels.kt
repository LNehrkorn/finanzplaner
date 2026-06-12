package com.finanzplaner.etf

/**
 * Ein an deutschen Boersen handelbarer UCITS-ETF.
 *
 * @param expReturn langfristig erwartete Gesamtrendite in % p.a. (Naeherung) —
 *        begrenzt zugleich den im Simulator einstellbaren Rendite-Bereich.
 * @param payoutMonths Monate (1-12), in denen ausgeschuettet wird; leer bei thesaurierend.
 * @param exp Regionale Zusammensetzung in % (Schluessel siehe RegionData).
 */
data class Etf(
    val ticker: String,
    val isin: String,
    val name: String,
    val acc: Boolean,
    val ter: Double,
    val divY: Double,
    val expReturn: Double,
    val holdings: Int,
    val desc: String,
    val payoutMonths: List<Int>,
    val exp: Map<String, Double>,
)

/** Vordefinierter Portfolio-Plan mit konkreten, in DE verfuegbaren ETFs. */
data class EtfPlan(
    val id: String,
    val name: String,
    val tagline: String,
    val description: String,
    val riskLevel: Int,          // 1 (defensiv) … 5 (offensiv)
    val horizonYears: Int,       // empfohlener Mindest-Anlagehorizont
    val positions: List<PlanPosition>,
)

data class PlanPosition(val ticker: String, val weight: Int)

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
