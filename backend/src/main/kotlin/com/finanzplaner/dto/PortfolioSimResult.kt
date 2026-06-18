package com.finanzplaner.dto

data class PortfolioSimResult(
    val rows: List<PortfolioRow>,
    val stepMonths: Int,
    val calendar: List<CalendarMonth>,       // naechste 12 Monate, Basis: aktuelle Werte
    val annualDividends: Double,             // Summe Kalender
    val endAnnualDividends: Double,          // erwartete Ausschuettung p.a. am Horizont-Ende
)
