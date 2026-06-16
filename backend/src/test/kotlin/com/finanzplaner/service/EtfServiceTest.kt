package com.finanzplaner.service

import com.finanzplaner.dto.RecommendationRequest
import com.finanzplaner.repository.EtfPlanRepository
import com.finanzplaner.repository.EtfRepository
import com.finanzplaner.repository.RegionRepository
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class EtfServiceTest {

    private val etfRepo = EtfRepository()
    private val planRepo = EtfPlanRepository()
    private val service = EtfService(etfRepo, planRepo, RegionRepository())

    @Test
    fun `bounds spiegeln das ETF-Universum`() {
        val b = service.bounds()
        assertTrue(b.minReturn in 4.0..7.0, "minReturn unplausibel: ${b.minReturn}")
        assertTrue(b.maxReturn in 8.0..11.0, "maxReturn unplausibel: ${b.maxReturn}")
        assertTrue(b.maxDividend in 3.0..6.0, "maxDividend unplausibel: ${b.maxDividend}")
    }

    @Test
    fun `alle Plan-Positionen existieren und summieren auf 100`() {
        val tickers = etfRepo.findAll().map { it.ticker }.toSet()
        for (plan in planRepo.findAll()) {
            assertEquals(100, plan.positions.sumOf { it.weight }, "Plan ${plan.id} summiert nicht auf 100")
            for (pos in plan.positions)
                assertTrue(pos.ticker in tickers, "Unbekannter Ticker ${pos.ticker} in ${plan.id}")
        }
    }

    @Test
    fun `Dividenden-Plan liefert Ausschuettungs-Kalender-faehige ETFs`() {
        val resolved = service.resolve(planRepo.findAll().first { it.id == "dividend-income" })
        assertTrue(resolved.blendedDiv > 3.0, "Dividenden-Plan zu niedrige Ausschuettung: ${resolved.blendedDiv}")
        assertTrue(resolved.results.all { it.etf.payoutMonths.isNotEmpty() })
    }

    @Test
    fun `Empfehlung im Einfach-Modus liefert thesaurierende ETFs bei divPref 0`() {
        val rec = service.recommend(RecommendationRequest(mode = "simple"))
        assertTrue(rec.results.isNotEmpty())
        assertEquals(100, rec.results.sumOf { it.alloc })
        assertTrue(rec.results.all { it.etf.acc }, "Bei divPref=0 nur thesaurierende ETFs")
    }

    @Test
    fun `Empfehlung mit hoher Dividendenpraeferenz bevorzugt Ausschuetter`() {
        val rec = service.recommend(RecommendationRequest(mode = "simple", divPref = 3.5))
        assertTrue(rec.blendedDiv > 1.5, "Blended Dividende zu niedrig: ${rec.blendedDiv}")
    }
}
