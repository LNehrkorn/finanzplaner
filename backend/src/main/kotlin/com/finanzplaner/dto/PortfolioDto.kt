package com.finanzplaner.dto

data class PortfolioSimRequest(val years: Int = 10)

data class PortfolioRow(
    val month: Int,
    val yr: Double,
    val total: Double,
    val invested: Double,
    val dividends: Double,           // kumulierte Ausschuettungen
    val values: Map<String, Double>, // Wert je Holding-Id
)

data class CalendarPayout(val holdingId: String, val name: String, val amount: Double)

data class CalendarMonth(
    val month: Int,                  // 1-12
    val total: Double,
    val payouts: List<CalendarPayout>,
)

data class PortfolioSimResult(
    val rows: List<PortfolioRow>,
    val stepMonths: Int,
    val calendar: List<CalendarMonth>,       // naechste 12 Monate, Basis: aktuelle Werte
    val annualDividends: Double,             // Summe Kalender
    val endAnnualDividends: Double,          // erwartete Ausschuettung p.a. am Horizont-Ende
)
