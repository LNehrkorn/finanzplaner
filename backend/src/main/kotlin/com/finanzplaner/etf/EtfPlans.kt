package com.finanzplaner.etf

/**
 * Vordefinierte Portfolio-Plaene mit konkreten, an deutschen Boersen
 * verfuegbaren (Xetra, sparplanfaehigen) UCITS-ETFs.
 */
object EtfPlans {

    val ALL: List<EtfPlan> = listOf(
        EtfPlan(
            id = "one-etf",
            name = "Die 1-ETF-Lösung",
            tagline = "Maximale Einfachheit",
            description = "Ein einziger ETF deckt über 3.700 Unternehmen aus Industrie- und Schwellenländern ab. Nichts zu rebalancen, ideal für den langfristigen Sparplan.",
            riskLevel = 3,
            horizonYears = 10,
            positions = listOf(PlanPosition("VWCE", 100)),
        ),
        EtfPlan(
            id = "classic-70-30",
            name = "Klassiker 70/30",
            tagline = "Bewährte Welt-Aufteilung",
            description = "70% Industrieländer + 30% Schwellenländer mit den günstigsten verfügbaren ETFs (Gesamt-TER ~0.07%). Der Standard unter Selbstentscheidern.",
            riskLevel = 3,
            horizonYears = 12,
            positions = listOf(PlanPosition("PRIW", 70), PlanPosition("IS3N", 30)),
        ),
        EtfPlan(
            id = "core-satellite",
            name = "Welt + Tech-Satellit",
            tagline = "Wachstum mit Kern-Stabilität",
            description = "Breiter Welt-Kern, ergänzt um einen NASDAQ-100-Satelliten für höhere Renditechancen und Schwellenländer zur Streuung. Höhere Schwankung als reine Welt-Portfolios.",
            riskLevel = 4,
            horizonYears = 15,
            positions = listOf(PlanPosition("IWDA", 65), PlanPosition("CNDX", 20), PlanPosition("IS3N", 15)),
        ),
        EtfPlan(
            id = "dividend-income",
            name = "Dividenden-Einkommen",
            tagline = "Regelmäßiger Cashflow",
            description = "Drei ausschüttende Qualitäts-Dividenden-ETFs mit ~3.4% p.a. Ausschüttung. Durch die quartalsweisen Zahltermine entsteht ein nahezu monatlicher Auszahlungskalender.",
            riskLevel = 3,
            horizonYears = 8,
            positions = listOf(PlanPosition("VHYL", 40), PlanPosition("TDIV", 30), PlanPosition("WQDV", 30)),
        ),
        EtfPlan(
            id = "esg",
            name = "Nachhaltig (ESG)",
            tagline = "Investieren mit Filter",
            description = "Globales Portfolio mit strengen Nachhaltigkeitsfiltern: kein Tabak, keine Waffen, keine fossilen Brennstoffe — inklusive Schwellenländer und Small Caps.",
            riskLevel = 3,
            horizonYears = 12,
            positions = listOf(PlanPosition("V3AA", 70), PlanPosition("SUSW", 30)),
        ),
        EtfPlan(
            id = "defensive",
            name = "Defensiv & Stabil",
            tagline = "Weniger Schwankung",
            description = "Minimum-Volatility-Kern dämpft Abschwünge, Europa-Dividenden liefern laufende Erträge, der All-World hält die Renditechance offen. Für kürzere Horizonte oder schwache Nerven.",
            riskLevel = 2,
            horizonYears = 6,
            positions = listOf(PlanPosition("MVOL", 50), PlanPosition("VWCE", 30), PlanPosition("VEUR", 20)),
        ),
    )

    fun resolve(plan: EtfPlan): ResolvedPlan {
        val results = plan.positions.map { EtfAllocation(EtfDatabase.byTicker.getValue(it.ticker), it.weight) }
        val regionSplit = HashMap<String, Double>()
        for ((etf, alloc) in results)
            for ((k, v) in etf.exp)
                regionSplit[k] = (regionSplit[k] ?: 0.0) + (v / 100.0) * (alloc / 100.0)
        return ResolvedPlan(
            plan = plan,
            results = results,
            blendedTer = results.sumOf { it.etf.ter * it.alloc / 100.0 },
            blendedDiv = results.sumOf { it.etf.divY * it.alloc / 100.0 },
            blendedReturn = results.sumOf { it.etf.expReturn * it.alloc / 100.0 },
            regionSplit = regionSplit,
        )
    }
}
