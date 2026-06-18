package com.finanzplaner.dto

data class PortfolioRow(
    val month: Int,
    val yr: Double,
    val total: Double,
    val invested: Double,
    val dividends: Double,           // kumulierte Ausschuettungen
    val values: Map<String, Double>, // Wert je Holding-Id
)
