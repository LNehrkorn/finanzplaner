package com.finanzplaner.dto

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
