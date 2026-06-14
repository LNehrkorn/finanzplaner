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
    fun `thesaurierend mit Vorabpauschale erzeugt Steuer und mindert Endwert`() {
        val ohne = SimulationCalculator.calc(
            SimulationInput(type = "thes", taxEnabled = true, vorabpauschale = false, years = 20)
        ).rows.last()
        val mit = SimulationCalculator.calc(
            SimulationInput(type = "thes", taxEnabled = true, vorabpauschale = true, usePauschbetrag = false, years = 20)
        ).rows.last()
        assertEquals(0.0, ohne.taxPaid, "Ohne Vorabpauschale keine Steuer bei thesaurierend")
        assertTrue(mit.taxPaid > 0, "Vorabpauschale muss Steuer erzeugen")
        assertTrue(mit.tot < ohne.tot, "Vorabpauschale muss Endvermoegen mindern")
    }

    @Test
    fun `Teilfreistellung reduziert die gezahlte Steuer`() {
        val voll = SimulationCalculator.calc(
            SimulationInput(type = "dist", taxEnabled = true, teilfreistellung = false, usePauschbetrag = false, years = 15)
        ).rows.last()
        val teil = SimulationCalculator.calc(
            SimulationInput(type = "dist", taxEnabled = true, teilfreistellung = true, usePauschbetrag = false, years = 15)
        ).rows.last()
        assertTrue(teil.taxPaid < voll.taxPaid, "Teilfreistellung muss Steuer senken")
        assertTrue(teil.taxPaid > 0, "Es bleibt Reststeuer")
    }

    @Test
    fun `targetWealthMonth wird gesetzt wenn Ziel erreichbar`() {
        val result = SimulationCalculator.calc(
            SimulationInput(hasTargetWealth = true, targetWealth = 100_000.0, years = 30)
        )
        assertTrue(result.targetWealthMonth != null, "Ziel sollte erreichbar sein")
    }

    @Test
    fun `purchase mindert das Gesamtvermoegen im Ereignisjahr`() {
        val base = SimulationInput(years = 20, etfReturn = 7.0)
        val ohne = SimulationCalculator.calc(base).rows.last()
        val mit = SimulationCalculator.calc(
            base.copy(goals = listOf(Goal(id = 1, name = "Haus", type = "purchase", icon = "haus", amount = 50_000.0, year = 10)))
        ).rows.last()
        assertTrue(mit.tot < ohne.tot, "Kauf muss Endvermoegen senken")
        // Differenz mindestens der Kaufbetrag (entgangene Verzinsung kommt obendrauf)
        assertTrue(ohne.tot - mit.tot >= 50_000.0, "Differenz muss mind. dem Kaufbetrag entsprechen")
    }

    @Test
    fun `business zieht Kapital ab und waechst als Firmenwert weiter`() {
        val base = SimulationInput(years = 25, etfReturn = 7.0)
        val result = SimulationCalculator.calc(
            base.copy(goals = listOf(Goal(id = 1, name = "Firma", type = "business", icon = "business", amount = 40_000.0, year = 5, annualReturn = 12.0)))
        )
        val atEvent = result.rows.first { it.month >= 6 * 12 }
        assertTrue(atEvent.biz > 0.0, "Firmenwert muss nach Gruendung existieren")
        val last = result.rows.last()
        assertTrue(last.biz > 40_000.0, "Firmenwert muss mit 12 %% p.a. ueber den Einsatz wachsen")
    }

    @Test
    fun `target-Goal liefert reachedMonth`() {
        val result = SimulationCalculator.calc(
            SimulationInput(years = 30, goals = listOf(Goal(id = 7, name = "Auto", type = "target", icon = "auto", amount = 50_000.0)))
        )
        val gp = result.goalProgress.first { it.id == 7 }
        assertTrue(gp.reachedMonth != null && gp.reachedMonth!! > 0, "Sparziel sollte erreicht werden")
    }
}
