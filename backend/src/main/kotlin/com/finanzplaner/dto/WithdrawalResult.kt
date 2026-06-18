package com.finanzplaner.dto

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
