package com.finanzplaner.dto

data class NetRequest(
    val grossMonthly: Double,
    val steuerklasse: String = "I",     // "I" | "III" | "IV"
    val churchTaxRate: Double = 0.0,    // Anteil der Lohnsteuer, z. B. 0.08 / 0.09
)

data class NetResponse(val netMonthly: Int)

/**
 * Eingabe des ausfuehrlichen Brutto-Netto-Rechners. Alle Geldbetraege monatlich.
 */
data class NetDetailRequest(
    val grossMonthly: Double,
    val steuerklasse: String = "I",         // "I".."VI"
    val church: Boolean = false,            // Kirchensteuer ja/nein
    val churchTaxRate: Double = 0.09,       // Anteil der Lohnsteuer (8 % / 9 %)
    val childless: Boolean = false,         // Pflegeversicherungs-Zuschlag fuer Kinderlose
    val kvZusatzbeitrag: Double = 2.5,      // KV-Zusatzbeitrag (voll, % p.a.) — AN traegt die Haelfte
    val taxFreeAllowance: Double = 0.0,     // steuerfreie Zuschuesse (€/Monat) — direkt aufs Netto
)

/** Vollstaendige Aufschluesselung Brutto → Netto (monatlich). */
data class NetBreakdown(
    val gross: Double,
    val rv: Double,            // Rentenversicherung (AN)
    val av: Double,            // Arbeitslosenversicherung (AN)
    val kv: Double,            // Krankenversicherung inkl. Zusatzbeitrag (AN)
    val pv: Double,            // Pflegeversicherung inkl. Kinderlosen-Zuschlag (AN)
    val socialTotal: Double,
    val lohnsteuer: Double,    // inkl. Solidaritaetszuschlag (vereinfacht)
    val churchTax: Double,
    val taxTotal: Double,
    val allowance: Double,     // steuerfreie Zuschuesse
    val net: Double,           // = brutto − sozial − steuern + zuschuesse
)
