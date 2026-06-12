package com.finanzplaner.simulation

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class SimulationCalculatorTest {

    @Test
    fun `default thesaurierend liefert plausible Endwerte`() {
        val result = SimulationCalculator.calc(SimulationInput())
        // years=25 -> Jahresschritte -> 26 Zeilen (Jahr 0..25)
        assertEquals(12, result.stepMonths)
        assertEquals(26, result.rows.size)
        val last = result.rows.last()
        assertTrue(last.etf > last.inv, "ETF-Wert muss ueber Einzahlungen liegen")
        assertTrue(last.tot > 250_000, "Endvermoegen unrealistisch niedrig: ${last.tot}")
    }

    @Test
    fun `kurze Zeitraeume liefern Monatsschritte`() {
        val result = SimulationCalculator.calc(SimulationInput(years = 3))
        assertEquals(1, result.stepMonths)
        assertEquals(37, result.rows.size) // Monat 0..36
        assertEquals(1, result.rows[1].month)
    }

    @Test
    fun `mittlere Zeitraeume liefern Quartalsschritte`() {
        val result = SimulationCalculator.calc(SimulationInput(years = 8))
        assertEquals(3, result.stepMonths)
        assertEquals(8 * 4 + 1, result.rows.size)
    }

    @Test
    fun `ausschuettend mit Steuer reduziert Nettodividende`() {
        val brutto = SimulationCalculator.calc(
            SimulationInput(type = "dist", taxEnabled = false, years = 10)
        ).rows.last()
        val netto = SimulationCalculator.calc(
            SimulationInput(type = "dist", taxEnabled = true, usePauschbetrag = false, years = 10)
        ).rows.last()
        assertTrue(netto.taxPaid > 0, "Mit Steuer muss Steuer anfallen")
        assertEquals(0.0, brutto.taxPaid, "Ohne Steuer keine Steuer")
    }

    @Test
    fun `targetWealthMonth wird gesetzt wenn Ziel erreichbar`() {
        val result = SimulationCalculator.calc(
            SimulationInput(hasTargetWealth = true, targetWealth = 100_000.0, years = 30)
        )
        assertTrue(result.targetWealthMonth != null, "Ziel sollte erreichbar sein")
    }
}
