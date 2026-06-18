package com.finanzplaner.dto

data class RecommendationRequest(
    val mode: String = "simple",                  // "simple" | "detail"
    val simpleAlloc: SimpleAlloc = SimpleAlloc(),
    val regions: List<RegionWeight> = emptyList(),
    val divPref: Double = 0.0,
)
