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

data class WithdrawalRow(
    val month: Int,            // Monat ab Renteneintritt (0 = Start)
    val yr: Double,            // Jahre ab Renteneintritt
    val age: Double,           // Alter
    val depot: Double,         // Depotwert Entnahme-Strategie, erwartete Rendite (Median-Pfad)
    val depotLow: Double,      // Entnahme-Strategie, pessimistischer Pfad
    val depotHigh: Double,     // Entnahme-Strategie, optimistischer Pfad
    val depotDivOnly: Double,  // Depotwert "nur Dividenden" (unangetastet, Median-Pfad)
    val withdrawal: Double,    // Netto-Substanzentnahme (nominal, Median-Pfad)
    val pension: Double,       // gesetzliche Rente (nominal)
    val dividend: Double,      // Netto-Dividende im Entnahme-Pfad (nominal)
    val divOnlyDividend: Double, // Netto-Dividende im "nur Dividenden"-Pfad (nominal)
    val need: Double,          // Bedarf (nominal)
    val tax: Double,           // kumulierte Steuer im Entnahme-Pfad bis zu diesem Monat (nominal)
    /** Abzinsung auf heutige Kaufkraft (inkl. Jahre bis Renteneintritt). */
    val realFactor: Double,
)

data class WithdrawalResult(
    val rows: List<WithdrawalRow>,
    val stepMonths: Int,
    /** Monatliche Rentenluecke in heutiger Kaufkraft: Bedarf - Rente - Netto-Dividende. */
    val rentenluecke: Double,
    /** Start-Substanzentnahme (netto) aus dem Depot, nominal bei Renteneintritt. */
    val initialMonthlyWithdrawalNominal: Double,
    /** Start-Substanzentnahme (netto) in heutiger Kaufkraft. */
    val initialMonthlyWithdrawalReal: Double,
    /** Netto-Einkommen "nur Dividenden" zum Start (Rente + Netto-Dividende), nominal. */
    val initialIncomeDivOnlyNominal: Double,
    /** Netto-Einkommen "nur Dividenden" zum Start, heutige Kaufkraft. */
    val initialIncomeDivOnlyReal: Double,
    /** Netto-Einkommen "mit Entnahme" zum Start (Rente + Netto-Dividende + Netto-Entnahme), nominal. */
    val initialIncomeWithdrawalNominal: Double,
    /** Netto-Einkommen "mit Entnahme" zum Start, heutige Kaufkraft. */
    val initialIncomeWithdrawalReal: Double,
    /** Einkommens-Komponenten zum Start fuer die Aufschluesselung (nominal + heutige Kaufkraft). */
    val initialPensionNominal: Double,
    val initialPensionReal: Double,
    val initialDividendNominal: Double,        // Netto-Dividende im Entnahme-Pfad
    val initialDividendReal: Double,
    val initialDivOnlyDividendNominal: Double, // Netto-Dividende im "nur Dividenden"-Pfad
    val initialDivOnlyDividendReal: Double,
    /** Monatlicher Bedarf bei Renteneintritt (nominal) und in heutiger Kaufkraft. */
    val needNominal: Double,
    val needReal: Double,
    /** Alter, in dem das Depot der Entnahme-Strategie aufgebraucht ist — null = haelt durch. */
    val depletionAgeMedian: Int?,
    val depletionAgeWorst: Int?,
    val depletionAgeBest: Int?,
    /** Alter, ab dem der "nur Dividenden"-Pfad aufgebraucht waere (i. d. R. null, da Depot waechst). */
    val depletionAgeDivOnly: Int?,
    /**
     * Alter, ab dem das real verfuegbare Einkommen (Rente + Netto-Dividende + Netto-Entnahme)
     * dauerhaft unter den Bedarf faellt — null = Bedarf wird bis zur Lebenserwartung gedeckt.
     * Echtes Risikomass auch fuer die dynamic-Strategie, deren Depot nie ganz auf null geht.
     */
    val shortfallAgeMedian: Int?,
    val shortfallAgeWorst: Int?,
    val shortfallAgeBest: Int?,
    /** Reicht das Kapital UND das Einkommen im Median-Pfad bis zur Lebenserwartung (kein Shortfall)? */
    val lastsUntilLifeExpectancy: Boolean,
    /** Anteil des Bedarfs, der "mit Entnahme" gedeckt ist (heutige Kaufkraft, 0..1+). */
    val needCoverageRatio: Double,
    /** Anteil des Bedarfs, der "nur Dividenden" gedeckt ist (heutige Kaufkraft, 0..1+). */
    val needCoverageDivOnly: Double,
    /** Kumulierte Steuer ueber den Ruhestand, Entnahme-Pfad Median (nominal). */
    val totalTaxNominal: Double,
    /** Kumulierte Steuer ueber den Ruhestand, Entnahme-Pfad Median (heutige Kaufkraft). */
    val totalTaxReal: Double,
)
