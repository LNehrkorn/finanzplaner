package com.finanzplaner.dto

data class SimulationRow(
    val month: Int,          // absoluter Monat (0 = Start)
    val yr: Double,          // month / 12
    val etf: Double,
    val tg: Double,
    val biz: Double,         // Summe der Firmenwerte (Gruendungen)
    val stock: Double,       // Wert des Mitarbeiteraktien-Pakets
    val inv: Double,
    val div: Double,
    val withdrawn: Double,
    val taxPaid: Double,
    val lastMonthlyDiv: Double,
    val lastMonthlyDivNet: Double,
    val tot: Double,
    /** Abzinsungsfaktor auf heutige Kaufkraft: 1 / (1+Inflation)^Jahre. Nominalwert × realFactor = Realwert. */
    val realFactor: Double = 1.0,
)
