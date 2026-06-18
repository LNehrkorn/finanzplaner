package com.finanzplaner.dto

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
