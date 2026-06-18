package com.finanzplaner.dto

data class Recommendation(
    val results: List<EtfAllocation>,
    val actual: Map<String, Double>,
    val target: Map<String, Double>,
    val blendedDiv: Double,
    val blendedTer: Double,
    val blendedReturn: Double,
    val empty: Boolean = false,
)
