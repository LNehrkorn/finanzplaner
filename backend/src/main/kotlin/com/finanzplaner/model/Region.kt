package com.finanzplaner.model

/**
 * Regionen-Definitionen. `code` ist ein ISO-Laendercode fuer Flaggen-Badges
 * im Frontend bzw. ein Symbolname ("globe", "chart") fuer Aggregate.
 */
data class Region(val key: String, val code: String, val label: String, val mapTo: Map<String, Double>)
