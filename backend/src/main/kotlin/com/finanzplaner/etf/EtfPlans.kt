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
        EtfPlan(
            id = "usa-focus",
            name = "USA-Fokus",
            tagline = "Schwergewicht Amerika",
            description = "Konzentriert auf den US-Markt: breiter S&P 500 als Basis, NASDAQ-100 für Technologie und US Small Caps für die Größenprämie. Wer an die anhaltende Dominanz amerikanischer Unternehmen glaubt.",
            riskLevel = 4,
            horizonYears = 12,
            positions = listOf(PlanPosition("VUAA", 55), PlanPosition("CNDX", 30), PlanPosition("XRS2", 15)),
        ),
        EtfPlan(
            id = "tech-future",
            name = "Tech & Zukunft",
            tagline = "Maximale Wachstumschance",
            description = "Reines Themen-Portfolio aus Technologie, Halbleitern und Künstlicher Intelligenz, ergänzt um den NASDAQ-100. Höchste Renditechance bei entsprechend hoher Schwankung — nur für lange Horizonte und starke Nerven.",
            riskLevel = 5,
            horizonYears = 15,
            positions = listOf(PlanPosition("XDWT", 40), PlanPosition("EQAC", 25), PlanPosition("SMGB", 20), PlanPosition("XAIX", 15)),
        ),
        EtfPlan(
            id = "emerging-focus",
            name = "Schwellenländer-Fokus",
            tagline = "Wachstumsmärkte übergewichtet",
            description = "Welt-Kern plus deutliche Übergewichtung der Schwellenländer und ein Indien-Satellit. Setzt auf die strukturell höheren Wachstumsraten aufstrebender Volkswirtschaften.",
            riskLevel = 4,
            horizonYears = 12,
            positions = listOf(PlanPosition("VWCE", 50), PlanPosition("XMME", 30), PlanPosition("FLXI", 20)),
        ),
        EtfPlan(
            id = "factor-mix",
            name = "Welt-Faktor-Mix",
            tagline = "Wissenschaftlich diversifiziert",
            description = "Gleichgewichtete Kombination der drei robustesten Aktienfaktoren — Quality, Value und Momentum. Streut über Anlagestile statt nur über Länder und glättet so einzelne Faktor-Schwächephasen.",
            riskLevel = 3,
            horizonYears = 12,
            positions = listOf(PlanPosition("IWQU", 34), PlanPosition("IWVL", 33), PlanPosition("IWMO", 33)),
        ),
        EtfPlan(
            id = "real-assets-income",
            name = "Immobilien & Dividende",
            tagline = "Sachwerte mit Cashflow",
            description = "Hohe Dividenden-ETFs kombiniert mit globalen und europäischen Immobilienaktien. Liefert laufende Ausschüttungen aus Mieten und Dividenden — ein Sachwert-Schwerpunkt fürs regelmäßige Einkommen.",
            riskLevel = 3,
            horizonYears = 8,
            positions = listOf(PlanPosition("VHYL", 40), PlanPosition("IWDP", 30), PlanPosition("IPRP", 30)),
        ),
        EtfPlan(
            id = "all-weather",
            name = "Allwetter mit Anleihen",
            tagline = "Aktien & Anleihen kombiniert",
            description = "Klassische Mischung aus weltweitem Aktien-Kern, global gestreuten Anleihen (EUR-abgesichert) und einem Minimum-Volatility-Baustein. Deutlich ruhigerer Verlauf — ideal für mittlere Horizonte oder als Brücke in die Entnahmephase.",
            riskLevel = 2,
            horizonYears = 5,
            positions = listOf(PlanPosition("VWCE", 45), PlanPosition("AGGH", 35), PlanPosition("MVOL", 20)),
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
