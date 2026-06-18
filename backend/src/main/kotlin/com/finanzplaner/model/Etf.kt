package com.finanzplaner.model

/**
 * Ein an deutschen Boersen handelbarer UCITS-ETF.
 *
 * @param expReturn langfristig erwartete Gesamtrendite in % p.a. (Naeherung) —
 *        begrenzt zugleich den im Simulator einstellbaren Rendite-Bereich.
 * @param payoutMonths Monate (1-12), in denen ausgeschuettet wird; leer bei thesaurierend.
 * @param exp Regionale Zusammensetzung in % (Schluessel siehe Region).
 */
data class Etf(
    val ticker: String,
    val isin: String,
    val name: String,
    val acc: Boolean,
    val ter: Double,
    val divY: Double,
    val expReturn: Double,
    val holdings: Int,
    val desc: String,
    val payoutMonths: List<Int>,
    val exp: Map<String, Double>,
)
