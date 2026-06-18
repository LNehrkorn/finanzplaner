package com.finanzplaner.dto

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
