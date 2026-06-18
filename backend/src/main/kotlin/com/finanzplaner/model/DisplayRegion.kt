package com.finanzplaner.model

/**
 * Anzeige-Regionen fuer die Ziel/Ist-Verteilung und die Weltkarte im Frontend.
 *
 * @param iso ISO-3166-1 numerisch (als String) — matcht die `id` im world-atlas
 *        TopoJSON; `null` bei Aggregat-Buckets (eu_x/em_x), die nicht auf der Karte liegen.
 * @param group "dev" (Industrieland) oder "em" (Schwellenland).
 * @param geo geografische Grossregion fuer die kontinentale Aufschluesselung.
 */
data class DisplayRegion(
    val key: String,
    val code: String,
    val label: String,
    val color: String,
    val iso: String? = null,
    val group: String? = null,
    val geo: String? = null,
)
