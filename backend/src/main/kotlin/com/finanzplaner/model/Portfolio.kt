package com.finanzplaner.model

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
