package com.finanzplaner.etf

/**
 * Regionen-Definitionen. `code` ist ein ISO-Laendercode fuer Flaggen-Badges
 * im Frontend bzw. ein Symbolname ("globe", "chart") fuer Aggregate.
 */
data class Region(val key: String, val code: String, val label: String, val mapTo: Map<String, Double>)

data class RegionGroup(val label: String, val regions: List<Region>)

object RegionData {

    val GROUPS: List<RegionGroup> = listOf(
        RegionGroup("Breite Kategorien", listOf(
            Region("dev", "globe", "Industrieländer (gesamt)",
                mapOf("usa" to 0.694, "jp" to 0.061, "gb" to 0.039, "fr" to 0.035, "ca" to 0.031, "ch" to 0.029, "de" to 0.027, "au" to 0.019, "nl" to 0.015, "dk" to 0.008, "se" to 0.007, "eu_x" to 0.035)),
            Region("em", "globe", "Schwellenländer (gesamt)",
                mapOf("cn" to 0.271, "in_" to 0.189, "tw" to 0.168, "kr" to 0.124, "br" to 0.051, "sa" to 0.037, "za" to 0.032, "mx" to 0.021, "id" to 0.017, "em_x" to 0.09)),
            Region("sc", "chart", "Small Caps (Industrieländer)",
                mapOf("usa" to 0.57, "jp" to 0.12, "gb" to 0.07, "ca" to 0.03, "au" to 0.03, "de" to 0.03, "fr" to 0.02, "nl" to 0.01, "eu_x" to 0.08, "em_x" to 0.02)),
        )),
        RegionGroup("Kontinente", listOf(
            Region("na", "globe", "Nordamerika", mapOf("usa" to 0.89, "ca" to 0.11)),
            Region("latam", "globe", "Lateinamerika", mapOf("br" to 0.50, "mx" to 0.25, "em_x" to 0.25)),
            Region("eu_cont", "globe", "Europa", mapOf("gb" to 0.22, "fr" to 0.16, "ch" to 0.135, "de" to 0.13, "nl" to 0.07, "se" to 0.05, "dk" to 0.04, "eu_x" to 0.195)),
            Region("af", "globe", "Afrika", mapOf("za" to 0.70, "em_x" to 0.30)),
            Region("asia_dev", "globe", "Asien-Pazifik (Industrie)", mapOf("jp" to 0.75, "au" to 0.23, "eu_x" to 0.02)),
            Region("asia_em", "globe", "Asien (Schwellenländer)", mapOf("cn" to 0.36, "in_" to 0.25, "tw" to 0.23, "kr" to 0.16)),
            Region("oce", "globe", "Ozeanien", mapOf("au" to 0.95, "em_x" to 0.05)),
        )),
        RegionGroup("Top 10 Industrieländer", listOf(
            Region("usa", "US", "USA", mapOf("usa" to 1.0)),
            Region("jp", "JP", "Japan", mapOf("jp" to 1.0)),
            Region("gb", "GB", "Großbritannien", mapOf("gb" to 1.0)),
            Region("fr", "FR", "Frankreich", mapOf("fr" to 1.0)),
            Region("ca", "CA", "Kanada", mapOf("ca" to 1.0)),
            Region("ch", "CH", "Schweiz", mapOf("ch" to 1.0)),
            Region("de", "DE", "Deutschland", mapOf("de" to 1.0)),
            Region("au", "AU", "Australien", mapOf("au" to 1.0)),
            Region("nl", "NL", "Niederlande", mapOf("nl" to 1.0)),
            Region("dk", "DK", "Dänemark", mapOf("dk" to 1.0)),
        )),
        RegionGroup("Top 10 Schwellenländer", listOf(
            Region("cn", "CN", "China", mapOf("cn" to 1.0)),
            Region("in", "IN", "Indien", mapOf("in_" to 1.0)),
            Region("tw", "TW", "Taiwan", mapOf("tw" to 1.0)),
            Region("kr", "KR", "Südkorea", mapOf("kr" to 1.0)),
            Region("br", "BR", "Brasilien", mapOf("br" to 1.0)),
            Region("sa", "SA", "Saudi-Arabien", mapOf("sa" to 1.0)),
            Region("za", "ZA", "Südafrika", mapOf("za" to 1.0)),
            Region("mx", "MX", "Mexiko", mapOf("mx" to 1.0)),
            Region("id", "ID", "Indonesien", mapOf("id" to 1.0)),
            Region("th", "TH", "Thailand", mapOf("em_x" to 1.0)),
        )),
    )

    val BY_KEY: Map<String, Region> = GROUPS.flatMap { it.regions }.associateBy { it.key }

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

    val DISPLAY: List<DisplayRegion> = listOf(
        DisplayRegion("usa", "US", "USA", "#34d399", "840", "dev", "Nordamerika"),
        DisplayRegion("jp", "JP", "Japan", "#2dd4bf", "392", "dev", "Asien-Pazifik"),
        DisplayRegion("cn", "CN", "China", "#f87171", "156", "em", "Asien-Pazifik"),
        DisplayRegion("gb", "GB", "Großbritannien", "#fbbf24", "826", "dev", "Europa"),
        DisplayRegion("in_", "IN", "Indien", "#fb923c", "356", "em", "Asien-Pazifik"),
        DisplayRegion("tw", "TW", "Taiwan", "#60a5fa", "158", "em", "Asien-Pazifik"),
        DisplayRegion("fr", "FR", "Frankreich", "#a78bfa", "250", "dev", "Europa"),
        DisplayRegion("kr", "KR", "Südkorea", "#4ade80", "410", "em", "Asien-Pazifik"),
        DisplayRegion("ca", "CA", "Kanada", "#facc15", "124", "dev", "Nordamerika"),
        DisplayRegion("ch", "CH", "Schweiz", "#e879f9", "756", "dev", "Europa"),
        DisplayRegion("de", "DE", "Deutschland", "#38bdf8", "276", "dev", "Europa"),
        DisplayRegion("au", "AU", "Australien", "#86efac", "36", "dev", "Asien-Pazifik"),
        DisplayRegion("nl", "NL", "Niederlande", "#fdba74", "528", "dev", "Europa"),
        DisplayRegion("br", "BR", "Brasilien", "#a3e635", "76", "em", "Lateinamerika"),
        DisplayRegion("sa", "SA", "Saudi-Arabien", "#2dd4bf", "682", "em", "Naher Osten & Afrika"),
        DisplayRegion("za", "ZA", "Südafrika", "#94a3b8", "710", "em", "Naher Osten & Afrika"),
        DisplayRegion("mx", "MX", "Mexiko", "#f87171", "484", "em", "Lateinamerika"),
        DisplayRegion("dk", "DK", "Dänemark", "#7dd3fc", "208", "dev", "Europa"),
        DisplayRegion("se", "SE", "Schweden", "#fbbf24", "752", "dev", "Europa"),
        DisplayRegion("id", "ID", "Indonesien", "#f59e0b", "360", "em", "Asien-Pazifik"),
        DisplayRegion("es", "ES", "Spanien", "#fca5a5", "724", "dev", "Europa"),
        DisplayRegion("it", "IT", "Italien", "#5eead4", "380", "dev", "Europa"),
        DisplayRegion("fi", "FI", "Finnland", "#93c5fd", "246", "dev", "Europa"),
        DisplayRegion("at", "AT", "Österreich", "#d8b4fe", "40", "dev", "Europa"),
        DisplayRegion("sg", "SG", "Singapur", "#fda4af", "702", "dev", "Asien-Pazifik"),
        DisplayRegion("hk", "HK", "Hongkong", "#f0abfc", "344", "dev", "Asien-Pazifik"),
        DisplayRegion("eu_x", "globe", "Europa (übrige)", "#64748b", null, "dev", "Europa"),
        DisplayRegion("em_x", "globe", "Schwellenländer (übrige)", "#475569", null, "em", null),
    )
}
