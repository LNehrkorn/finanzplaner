package com.finanzplaner.simulation

/**
 * Eingabeparameter der Simulation. Defaults entsprechen dem alten
 * `js/state/simulation-state.js` (Objekt `S`).
 */
data class SimulationInput(
    val netSalary: Double = 3000.0,
    val savingsRate: Double = 600.0,
    val years: Int = 25,
    val etfAmount: Double = 400.0,
    val tgAmount: Double = 200.0,
    val hasTg: Boolean = false,
    val hasCap: Boolean = false,
    val tgCap: Double = 9000.0,
    val afterCap: String = "etf",          // "etf" | "stop"
    val etfReturn: Double = 7.0,           // % p.a.
    val tgRate: Double = 3.0,              // % p.a.
    val type: String = "thes",             // "thes" | "dist"
    val divYield: Double = 2.0,            // %
    val reinv: String = "full",            // "full" | "partial" | "none"
    val reinvRatio: Double = 50.0,         // % bei "partial"
    val divThresh: Boolean = false,
    val divThreshMode: String = "full",    // "full" | "sparrate"
    val divThreshAmt: Double = 600.0,
    val hasTargetWealth: Boolean = false,
    val targetWealth: Double = 500000.0,
    val stages: List<Stage> = emptyList(),
    val taxEnabled: Boolean = false,
    val usePauschbetrag: Boolean = true,
    val pauschbetrag: Double = 1000.0,
)

data class Stage(
    val id: Int,
    val year: Int,
    val etfAmount: Double,
    val tgAmount: Double,
)

data class SimulationRow(
    val month: Int,          // absoluter Monat (0 = Start)
    val yr: Double,          // month / 12
    val etf: Double,
    val tg: Double,
    val inv: Double,
    val div: Double,
    val withdrawn: Double,
    val taxPaid: Double,
    val lastMonthlyDiv: Double,
    val lastMonthlyDivNet: Double,
    val tot: Double,
)

data class SimulationResult(
    val rows: List<SimulationRow>,
    /** Schrittweite der Chart-Punkte in Monaten (1, 3 oder 12). */
    val stepMonths: Int,
    val tgCapMonth: Int? = null,
    val divGoalMonth: Int? = null,
    val targetWealthMonth: Int? = null,
)
