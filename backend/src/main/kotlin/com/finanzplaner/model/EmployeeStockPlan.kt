package com.finanzplaner.model

/**
 * Mitarbeiteraktien-Paket (Employee Stock).
 *
 * Zuteilung als geldwerter Vorteil: das Paket waechst um den vollen Zuteilungswert,
 * die Abgabenlast (volle Steuerpflicht im MVP) wird als Cash-Abfluss dem Depot entnommen.
 * Das Paket zaehlt als eigene Vermoegensposition zum Gesamtvermoegen; der Verkaufserloes
 * wird dreigeteilt (Depot / Tagesgeld / Auszahlung).
 *
 * Felder als String statt Enum (Konvention wie [Goal.type]) — spiegeln die TS-Unions.
 */
data class EmployeeStockPlan(
    val grantType: String,                      // "fixedAmount" | "percentOfGross"
    val grantValue: Double,                     // € je Event (fixed) oder % vom Jahresbrutto (percent)
    val grantFrequency: String,                 // "once" | "monthly" | "yearly"
    val vestingMonths: Int = 0,                 // MVP: vorhanden, ungenutzt
    val sellIntervalMonths: Int = 12,           // 0 = sofort bei Zuteilung
    val sellPercentPerEvent: Double = 100.0,    // 0..100 des freien Bestands je Verkauf
    val allocPortfolioPct: Double = 0.0,        // Summe der drei Allok.-Anteile = 100
    val allocTagesgeldPct: Double = 0.0,
    val allocPayoutPct: Double = 100.0,
    val employerMatchEnabled: Boolean = false,
    val employerMatchPercent: Double = 0.0,     // AG zahlt zusaetzlich % des Mitarbeiter-Betrags
    val employerMatchCapAnnual: Double? = null, // max. Matching € pro Jahr
    val expReturn: Double = 7.0,                // erwartete Rendite des Pakets % p.a.
)
