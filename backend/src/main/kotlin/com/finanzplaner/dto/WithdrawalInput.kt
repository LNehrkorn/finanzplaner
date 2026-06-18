package com.finanzplaner.dto

/**
 * Eingabe der Entnahmephase. Schliesst an das Endvermoegen der Ansparphase an
 * ([startCapital] = nominaler Endwert aus dem SimulationService).
 *
 * Geldbetraege fuer Rente und Bedarf werden in heutiger Kaufkraft eingegeben und
 * intern auf den jeweiligen Zeitpunkt hochinflationiert.
 */
data class WithdrawalInput(
    val startCapital: Double = 500000.0,     // nominaler Depotwert bei Renteneintritt
    val yearsToRetirement: Int = 25,         // Jahre von heute bis Renteneintritt (aus der Ansparphase)
    val retirementAge: Int = 67,             // Renteneintrittsalter
    val lifeExpectancy: Int = 90,            // Lebenserwartung
    val strategy: String = "fixed4pct",      // "fixed4pct" | "dynamic"
    val withdrawalRate: Double = 4.0,        // % — Startentnahme (fixed) bzw. Anteil des Depots p.a. (dynamic)
    val expectedReturn: Double = 5.0,        // erwartete Gesamtrendite im Ruhestand (% p.a., inkl. Dividende)
    val returnVolatility: Double = 12.0,     // Streuung fuer den Best/Worst-Korridor (% p.a.)
    val inflationRate: Double = 2.0,         // Inflation (% p.a.)
    val statutoryPension: Double = 0.0,      // gesetzliche Rente monatlich (heutige Kaufkraft)
    val dividendYield: Double = 2.0,         // Dividendenrendite p.a. (% vom aktuellen Depotwert)
    val monthlyNeed: Double = 2000.0,        // monatlicher Bedarf im Ruhestand (heutige Kaufkraft)
)
