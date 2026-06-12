package com.finanzplaner.etf

import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/etf")
class EtfController {

    /** Komplettes ETF-Universum (fuer Depot-Picker etc.). */
    @GetMapping("/catalog")
    fun catalog(): List<Etf> = EtfDatabase.ALL

    /** Im ETF-Universum abbildbare Grenzen fuer Rendite-/Dividenden-Regler. */
    @GetMapping("/bounds")
    fun bounds(): EtfBounds = EtfDatabase.bounds()

    /** Vordefinierte Plaene inkl. aufgeloester ETFs und Kennzahlen. */
    @GetMapping("/plans")
    fun plans(): List<ResolvedPlan> = EtfPlans.ALL.map { EtfPlans.resolve(it) }

    /** Regionen-Gruppen fuer den Detail-Modus. */
    @GetMapping("/regions")
    fun regions(): List<RegionGroup> = RegionData.GROUPS

    /** Anzeige-Regionen (Farben/Codes) fuer die Ziel/Ist-Verteilung. */
    @GetMapping("/display-regions")
    fun displayRegions(): List<RegionData.DisplayRegion> = RegionData.DISPLAY

    /** Individuelle Empfehlung (Einfach- oder Detail-Modus). */
    @PostMapping("/recommend")
    fun recommend(@RequestBody req: RecommendationRequest): Recommendation =
        RecommendationEngine.compute(req)
            ?: Recommendation(emptyList(), emptyMap(), emptyMap(), 0.0, 0.0, 0.0, empty = true)
}
