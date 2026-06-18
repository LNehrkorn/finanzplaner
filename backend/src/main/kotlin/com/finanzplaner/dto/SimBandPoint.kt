package com.finanzplaner.dto

/** Perzentil-Punkt des Monte-Carlo-Bands fuer einen Chart-Monat (Gesamtvermoegen, nominal). */
data class SimBandPoint(
    val month: Int,
    val p10: Double,
    val p50: Double,
    val p90: Double,
)
