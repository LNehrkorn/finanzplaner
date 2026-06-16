package com.finanzplaner.model

/**
 * Unerwarteter Zu- oder Abfluss (Erbe, Bonus, grosse Anschaffung).
 *
 * - [amount] > 0: Zufluss (z. B. Erbe/Bonus) — wird dem Depot zugefuehrt und erhoeht das eingezahlte Kapital.
 * - [amount] < 0: Abfluss (z. B. Hauskauf) — wird dem Vermoegen entnommen (zuerst Tagesgeld, dann ETF).
 * - [recurring] = true: wiederkehrend ab [year]/[month] im Abstand von [intervalMonths] (bis Ende des Horizonts).
 */
data class SpecialFlow(
    val id: Int,
    val name: String,
    val amount: Double,
    val year: Int = 0,                 // Startjahr
    val month: Int = 0,                // Monat im Jahr, 0..11 (0 = Jahresbeginn)
    val recurring: Boolean = false,    // einmalig (false) oder wiederkehrend (true)
    val intervalMonths: Int = 12,      // Wiederholungsabstand in Monaten (nur recurring)
    val icon: String = "custom",       // "erbe" | "bonus" | "haus" | "auto" | "custom"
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
