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
