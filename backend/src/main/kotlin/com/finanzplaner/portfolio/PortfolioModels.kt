package com.finanzplaner.portfolio

/**
 * Eine Depot-Position. Kann aus dem ETF-Katalog uebernommen oder frei
 * gepflegt werden (eigene Rendite-/Dividenden-Annahmen).
 */
data class Holding(
    val id: String,
    val name: String,
    val ticker: String = "",
    val isin: String = "",
    val value: Double = 0.0,               // aktueller Depotwert in EUR
    val monthlyContribution: Double = 0.0, // laufende Sparrate in EUR
    val expReturn: Double = 7.0,           // erwartete Gesamtrendite % p.a.
    val divYield: Double = 0.0,            // Ausschuettungsrendite % p.a.
    val acc: Boolean = true,               // thesaurierend?
    val payoutMonths: List<Int> = emptyList(), // Monate 1-12 mit Ausschuettung
)

data class Portfolio(val holdings: List<Holding> = emptyList())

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
