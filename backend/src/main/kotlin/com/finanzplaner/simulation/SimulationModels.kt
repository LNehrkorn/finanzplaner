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
    val teilfreistellung: Boolean = false, // 30 % Teilfreistellung fuer Aktien-ETFs
    val vorabpauschale: Boolean = false,   // jaehrliche Vorabpauschale einberechnen
    val basiszins: Double = 2.53,          // Basiszins fuer die Vorabpauschale (% p.a.)
    val goals: List<Goal> = emptyList(),   // Sparziele, grosse Kaeufe und Gruendungen
)

data class Stage(
    val id: Int,
    val year: Int,
    val etfAmount: Double,
    val tgAmount: Double,
)

/**
 * Sparziel, grosser Kauf oder Firmengruendung.
 *
 * - [type] = "target":   reines Sparziel — es wird ermittelt, wann das Gesamtvermoegen [amount] erreicht.
 * - [type] = "purchase": einmaliger Kauf — im Jahr [year] wird [amount] dem Vermoegen entnommen (Geld weg).
 * - [type] = "business": Gruendung — im Jahr [year] wird [amount] entnommen und waechst danach mit
 *                        [annualReturn] % p.a. als eigener Firmenwert weiter (zaehlt zum Gesamtvermoegen).
 */
data class Goal(
    val id: Int,
    val name: String,
    val type: String,                  // "target" | "purchase" | "business"
    val icon: String = "custom",       // "haus" | "auto" | "business" | "target" | "custom"
    val amount: Double,
    val year: Int = 0,                 // Ereignisjahr (purchase/business)
    val annualReturn: Double = 0.0,    // nur business: Firmen-Rendite % p.a.
)

data class GoalProgress(
    val id: Int,
    val reachedMonth: Int?,            // erster Monat, in dem das Ziel erreicht wurde; null = nicht erreicht
)

data class SimulationRow(
    val month: Int,          // absoluter Monat (0 = Start)
    val yr: Double,          // month / 12
    val etf: Double,
    val tg: Double,
    val biz: Double,         // Summe der Firmenwerte (Gruendungen)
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
    val goalProgress: List<GoalProgress> = emptyList(),
)
