package com.finanzplaner.dto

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
