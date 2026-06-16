package com.finanzplaner.model

/**
 * Regionen-Definitionen. `code` ist ein ISO-Laendercode fuer Flaggen-Badges
 * im Frontend bzw. ein Symbolname ("globe", "chart") fuer Aggregate.
 */
data class Region(val key: String, val code: String, val label: String, val mapTo: Map<String, Double>)

data class RegionGroup(val label: String, val regions: List<Region>)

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
