package com.finanzplaner.dto

/** Im ETF-Universum abbildbare Grenzen fuer Simulator-Regler. */
data class EtfBounds(
    val minReturn: Double,
    val maxReturn: Double,
    val maxDividend: Double,
)
