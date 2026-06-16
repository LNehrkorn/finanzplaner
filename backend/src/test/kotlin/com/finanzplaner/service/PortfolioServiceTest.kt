package com.finanzplaner.service

import com.fasterxml.jackson.module.kotlin.jacksonObjectMapper
import com.finanzplaner.model.Holding
import com.finanzplaner.model.Portfolio
import com.finanzplaner.repository.CareerRepository
import com.finanzplaner.repository.PortfolioRepository
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class PortfolioServiceTest {

    private val service = PortfolioService(
        PortfolioRepository(jacksonObjectMapper()),
        SimulationService(CareerService(CareerRepository())),
    )

    private val depot = Portfolio(
        holdings = listOf(
            Holding(id = "a", name = "All-World Acc", value = 10_000.0, monthlyContribution = 200.0, expReturn = 7.0, acc = true),
            Holding(
                id = "b", name = "High Dividend", value = 5_000.0, monthlyContribution = 100.0,
                expReturn = 6.5, divYield = 3.4, acc = false, payoutMonths = listOf(3, 6, 9, 12),
            ),
        )
    )

    @Test
    fun `Simulation waechst und zaehlt Einzahlungen korrekt`() {
        val result = service.simulate(depot, years = 10)
        val last = result.rows.last()
        assertEquals(15_000.0 + 300.0 * 120, last.invested)
        assertTrue(last.total > last.invested, "Depot sollte ueber Einzahlungen wachsen")
        assertTrue(last.dividends > 0, "Ausschuetter muss Dividenden liefern")
    }

    @Test
    fun `Kalender zeigt Auszahlungen nur in gepflegten Monaten`() {
        val cal = service.buildCalendar(depot.holdings) { it.value }
        assertEquals(12, cal.size)
        assertTrue(cal.first { it.month == 3 }.total > 0)
        assertEquals(0.0, cal.first { it.month == 1 }.total)
        // 4 Termine x (5000 * 3.4% / 4) = 170 EUR pro Jahr
        assertEquals(170.0, cal.sumOf { it.total }, 0.01)
    }

    @Test
    fun `Kurze Horizonte simulieren monatlich`() {
        val result = service.simulate(depot, years = 2)
        assertEquals(1, result.stepMonths)
        assertEquals(25, result.rows.size)
    }
}
