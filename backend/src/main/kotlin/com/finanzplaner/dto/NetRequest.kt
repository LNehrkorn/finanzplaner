package com.finanzplaner.dto

data class NetRequest(
    val grossMonthly: Double,
    val steuerklasse: String = "I",     // "I" | "III" | "IV"
    val churchTaxRate: Double = 0.0,    // Anteil der Lohnsteuer, z. B. 0.08 / 0.09
)
