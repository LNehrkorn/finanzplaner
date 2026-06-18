package com.finanzplaner.model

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
