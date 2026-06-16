package com.finanzplaner.controller

import com.finanzplaner.dto.EtfBounds
import com.finanzplaner.dto.Recommendation
import com.finanzplaner.dto.RecommendationRequest
import com.finanzplaner.dto.ResolvedPlan
import com.finanzplaner.model.DisplayRegion
import com.finanzplaner.model.Etf
import com.finanzplaner.model.RegionGroup
import com.finanzplaner.service.EtfService
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/etf")
class EtfController(private val service: EtfService) {

    /** Komplettes ETF-Universum (fuer Depot-Picker etc.). */
    @GetMapping("/catalog")
    fun catalog(): List<Etf> = service.catalog()

    /** Im ETF-Universum abbildbare Grenzen fuer Rendite-/Dividenden-Regler. */
    @GetMapping("/bounds")
    fun bounds(): EtfBounds = service.bounds()

    /** Vordefinierte Plaene inkl. aufgeloester ETFs und Kennzahlen. */
    @GetMapping("/plans")
    fun plans(): List<ResolvedPlan> = service.plans()

    /** Regionen-Gruppen fuer den Detail-Modus. */
    @GetMapping("/regions")
    fun regions(): List<RegionGroup> = service.regions()

    /** Anzeige-Regionen (Farben/Codes) fuer die Ziel/Ist-Verteilung. */
    @GetMapping("/display-regions")
    fun displayRegions(): List<DisplayRegion> = service.displayRegions()

    /** Individuelle Empfehlung (Einfach- oder Detail-Modus). */
    @PostMapping("/recommend")
    fun recommend(@RequestBody req: RecommendationRequest): Recommendation = service.recommend(req)
}
