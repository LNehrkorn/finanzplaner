package com.finanzplaner.dto

import com.finanzplaner.model.EmployeeStockPlan
import com.finanzplaner.model.Goal
import com.finanzplaner.model.SpecialFlow
import com.finanzplaner.model.Stage

/**
 * Eingabeparameter der Simulation. Defaults entsprechen dem alten
 * `js/state/simulation-state.js` (Objekt `S`).
 */
data class SimulationInput(
    val netSalary: Double = 3000.0,
    val grossSalary: Double = 0.0,         // Brutto-Monatsgehalt — nur fuer die Steuer der Mitarbeiteraktien
    val savingsRate: Double = 600.0,
    val startCapital: Double = 0.0,        // bereits vorhandene Rücklagen / Startkapital (fliesst ins ETF-Depot)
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
    val inflationRate: Double = 2.0,       // jaehrliche Inflation (% p.a.) fuer die Kaufkraftbereinigung
    val specialFlows: List<SpecialFlow> = emptyList(), // Sonderzahlungen: Erbe, Bonus, grosse Anschaffungen
    val montecarlo: Boolean = false,       // Rendite-Unsicherheit als Perzentil-Band berechnen
    val returnStdDev: Double = 15.0,       // Streuung der Jahresrendite (% p.a.) fuer Monte-Carlo
    val employeeStock: EmployeeStockPlan? = null, // optionales Mitarbeiteraktien-Paket
)
