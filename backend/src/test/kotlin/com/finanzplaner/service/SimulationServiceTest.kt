package com.finanzplaner.service

import com.finanzplaner.dto.SimulationInput
import com.finanzplaner.model.EmployeeStockPlan
import com.finanzplaner.model.Goal
import com.finanzplaner.model.SpecialFlow
import com.finanzplaner.repository.CareerRepository
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class SimulationServiceTest {

    private val calc = SimulationService(CareerService(CareerRepository()))

    @Test
    fun `default thesaurierend liefert plausible Endwerte`() {
        val result = calc.calc(SimulationInput())
        // years=25 -> Jahresschritte -> 26 Zeilen (Jahr 0..25)
        assertEquals(12, result.stepMonths)
        assertEquals(26, result.rows.size)
        val last = result.rows.last()
        assertTrue(last.etf > last.inv, "ETF-Wert muss ueber Einzahlungen liegen")
        assertTrue(last.tot > 250_000, "Endvermoegen unrealistisch niedrig: ${last.tot}")
    }

    @Test
    fun `kurze Zeitraeume liefern Monatsschritte`() {
        val result = calc.calc(SimulationInput(years = 3))
        assertEquals(1, result.stepMonths)
        assertEquals(37, result.rows.size) // Monat 0..36
        assertEquals(1, result.rows[1].month)
    }

    @Test
    fun `mittlere Zeitraeume liefern Quartalsschritte`() {
        val result = calc.calc(SimulationInput(years = 8))
        assertEquals(3, result.stepMonths)
        assertEquals(8 * 4 + 1, result.rows.size)
    }

    @Test
    fun `ausschuettend mit Steuer reduziert Nettodividende`() {
        val brutto = calc.calc(
            SimulationInput(type = "dist", taxEnabled = false, years = 10)
        ).rows.last()
        val netto = calc.calc(
            SimulationInput(type = "dist", taxEnabled = true, usePauschbetrag = false, years = 10)
        ).rows.last()
        assertTrue(netto.taxPaid > 0, "Mit Steuer muss Steuer anfallen")
        assertEquals(0.0, brutto.taxPaid, "Ohne Steuer keine Steuer")
    }

    @Test
    fun `thesaurierend mit Vorabpauschale erzeugt Steuer und mindert Endwert`() {
        val ohne = calc.calc(
            SimulationInput(type = "thes", taxEnabled = true, vorabpauschale = false, years = 20)
        ).rows.last()
        val mit = calc.calc(
            SimulationInput(type = "thes", taxEnabled = true, vorabpauschale = true, usePauschbetrag = false, years = 20)
        ).rows.last()
        assertEquals(0.0, ohne.taxPaid, "Ohne Vorabpauschale keine Steuer bei thesaurierend")
        assertTrue(mit.taxPaid > 0, "Vorabpauschale muss Steuer erzeugen")
        assertTrue(mit.tot < ohne.tot, "Vorabpauschale muss Endvermoegen mindern")
    }

    @Test
    fun `Teilfreistellung reduziert die gezahlte Steuer`() {
        val voll = calc.calc(
            SimulationInput(type = "dist", taxEnabled = true, teilfreistellung = false, usePauschbetrag = false, years = 15)
        ).rows.last()
        val teil = calc.calc(
            SimulationInput(type = "dist", taxEnabled = true, teilfreistellung = true, usePauschbetrag = false, years = 15)
        ).rows.last()
        assertTrue(teil.taxPaid < voll.taxPaid, "Teilfreistellung muss Steuer senken")
        assertTrue(teil.taxPaid > 0, "Es bleibt Reststeuer")
    }

    @Test
    fun `targetWealthMonth wird gesetzt wenn Ziel erreichbar`() {
        val result = calc.calc(
            SimulationInput(hasTargetWealth = true, targetWealth = 100_000.0, years = 30)
        )
        assertTrue(result.targetWealthMonth != null, "Ziel sollte erreichbar sein")
    }

    @Test
    fun `purchase mindert das Gesamtvermoegen im Ereignisjahr`() {
        val base = SimulationInput(years = 20, etfReturn = 7.0)
        val ohne = calc.calc(base).rows.last()
        val mit = calc.calc(
            base.copy(goals = listOf(Goal(id = 1, name = "Haus", type = "purchase", icon = "haus", amount = 50_000.0, year = 10)))
        ).rows.last()
        assertTrue(mit.tot < ohne.tot, "Kauf muss Endvermoegen senken")
        // Differenz mindestens der Kaufbetrag (entgangene Verzinsung kommt obendrauf)
        assertTrue(ohne.tot - mit.tot >= 50_000.0, "Differenz muss mind. dem Kaufbetrag entsprechen")
    }

    @Test
    fun `business zieht Kapital ab und waechst als Firmenwert weiter`() {
        val base = SimulationInput(years = 25, etfReturn = 7.0)
        val result = calc.calc(
            base.copy(goals = listOf(Goal(id = 1, name = "Firma", type = "business", icon = "business", amount = 40_000.0, year = 5, annualReturn = 12.0)))
        )
        val atEvent = result.rows.first { it.month >= 6 * 12 }
        assertTrue(atEvent.biz > 0.0, "Firmenwert muss nach Gruendung existieren")
        val last = result.rows.last()
        assertTrue(last.biz > 40_000.0, "Firmenwert muss mit 12 %% p.a. ueber den Einsatz wachsen")
    }

    @Test
    fun `realFactor zinst nominale Werte auf heutige Kaufkraft ab`() {
        val result = calc.calc(SimulationInput(years = 25, inflationRate = 2.0))
        val first = result.rows.first()
        val last = result.rows.last()
        assertEquals(1.0, first.realFactor, 1e-9, "Start (Jahr 0) hat Faktor 1")
        // 1 / 1.02^25 ~= 0.6095
        assertEquals(1.0 / Math.pow(1.02, 25.0), last.realFactor, 1e-6)
        assertTrue(last.realFactor < 1.0, "Spaeterer Faktor muss < 1 sein")
        val real = last.tot * last.realFactor
        assertTrue(real < last.tot, "Realwert muss unter Nominalwert liegen")
    }

    @Test
    fun `ohne Inflation bleibt realFactor bei 1`() {
        val last = calc.calc(SimulationInput(years = 20, inflationRate = 0.0)).rows.last()
        assertEquals(1.0, last.realFactor, 1e-9)
    }

    @Test
    fun `Zufluss erhoeht Endvermoegen und eingezahltes Kapital`() {
        val base = SimulationInput(years = 20, etfReturn = 7.0)
        val ohne = calc.calc(base).rows.last()
        val mit = calc.calc(
            base.copy(specialFlows = listOf(SpecialFlow(id = 1, name = "Erbe", amount = 50_000.0, year = 5)))
        ).rows.last()
        assertTrue(mit.tot > ohne.tot, "Zufluss muss Endvermoegen erhoehen")
        // Erbe zaehlt als Kapitaleinlage, nicht als Kursgewinn
        assertEquals(50_000.0, mit.inv - ohne.inv, 1e-6, "Zufluss muss eingezahltes Kapital um den Betrag erhoehen")
        // Plus Verzinsung ueber 15 Jahre -> Wertzuwachs deutlich groesser als der Einsatz
        assertTrue(mit.tot - ohne.tot > 50_000.0, "Zufluss muss bis Horizont mitwachsen")
    }

    @Test
    fun `Abfluss senkt Endvermoegen ohne eingezahltes Kapital zu aendern`() {
        val base = SimulationInput(years = 20, etfReturn = 7.0)
        val ohne = calc.calc(base).rows.last()
        val mit = calc.calc(
            base.copy(specialFlows = listOf(SpecialFlow(id = 1, name = "Hauskauf", amount = -40_000.0, year = 8)))
        ).rows.last()
        assertTrue(mit.tot < ohne.tot, "Abfluss muss Endvermoegen senken")
        assertEquals(ohne.inv, mit.inv, 1e-6, "Abfluss aendert das eingezahlte Kapital nicht")
    }

    @Test
    fun `wiederkehrender Zufluss wirkt mehrfach`() {
        val base = SimulationInput(years = 10, etfReturn = 0.0, etfAmount = 0.0)
        val einmal = calc.calc(
            base.copy(specialFlows = listOf(SpecialFlow(id = 1, name = "Bonus", amount = 1_000.0, year = 1, recurring = false)))
        ).rows.last()
        val jaehrlich = calc.calc(
            base.copy(specialFlows = listOf(SpecialFlow(id = 1, name = "Bonus", amount = 1_000.0, year = 1, recurring = true, intervalMonths = 12)))
        ).rows.last()
        assertEquals(1_000.0, einmal.tot, 1e-6, "Einmaliger Bonus genau einmal")
        assertTrue(jaehrlich.tot >= 9_000.0, "Jaehrlicher Bonus ab Jahr 1 muss sich mehrfach summieren: ${jaehrlich.tot}")
    }

    @Test
    fun `Startkapital seedet das Depot und zaehlt als eingelegtes Kapital`() {
        val base = SimulationInput(years = 20, etfReturn = 7.0)
        val ohne = calc.calc(base)
        val mit = calc.calc(base.copy(startCapital = 50_000.0))
        assertEquals(50_000.0, mit.rows.first().tot, 1e-6, "Monat 0 muss das Startkapital zeigen")
        assertEquals(50_000.0, mit.rows.first().inv, 1e-6)
        // Startkapital verzinst sich -> Endwert-Differenz groesser als der Einsatz
        assertTrue(mit.rows.last().tot - ohne.rows.last().tot > 50_000.0, "Startkapital muss mitwachsen")
        assertEquals(50_000.0, mit.rows.last().inv - ohne.rows.last().inv, 1e-6, "Startkapital erhoeht das eingelegte Kapital")
    }

    @Test
    fun `konstante Jahresrendite-Sequenz entspricht der festen Rendite`() {
        val s = SimulationInput(years = 20, etfReturn = 6.0)
        val fix = calc.calc(s).rows.last().tot
        val seq = calc.calc(s, List(20) { 6.0 }).rows.last().tot
        assertEquals(fix, seq, 1e-6, "Per-Jahr-Refactor darf das Ergebnis nicht veraendern")
    }

    @Test
    fun `Monte-Carlo-Band ist geordnet und um den Erwartungswert zentriert`() {
        val s = SimulationInput(years = 25, etfReturn = 7.0, returnStdDev = 15.0, montecarlo = true)
        val bands = calc.computeBands(s, calc.calc(s).rows.map { it.month })
        assertEquals(26, bands.size, "Ein Bandpunkt je Chart-Zeile")
        for (b in bands) {
            assertTrue(b.p10 <= b.p50 + 1e-6 && b.p50 <= b.p90 + 1e-6, "Perzentile muessen geordnet sein")
        }
        val expectedEnd = calc.calc(s).rows.last().tot
        val medianEnd = bands.last().p50
        // Median sollte in der Groessenordnung des Erwartungswerts liegen (Streuung erlaubt Abweichung)
        assertTrue(medianEnd in expectedEnd * 0.5..expectedEnd * 1.2, "Median ($medianEnd) nahe Erwartungswert ($expectedEnd)")
    }

    @Test
    fun `ohne montecarlo bleibt das Band leer`() {
        assertTrue(calc.calc(SimulationInput()).bands.isEmpty())
    }

    // ── Mitarbeiteraktien ──────────────────────────────────────────────────────

    /** Plan, der nichts verkauft → das Paket bleibt als Bestand sichtbar. */
    private fun heldPlan(grant: Double = 5_000.0) = EmployeeStockPlan(
        grantType = "fixedAmount", grantValue = grant, grantFrequency = "yearly",
        sellIntervalMonths = 1, sellPercentPerEvent = 0.0,
        allocPortfolioPct = 0.0, allocTagesgeldPct = 0.0, allocPayoutPct = 100.0, expReturn = 7.0,
    )

    @Test
    fun `Zuteilung erhoeht das Aktienpaket und das Gesamtvermoegen`() {
        val base = SimulationInput(years = 10, etfReturn = 7.0)
        val ohne = calc.calc(base).rows.last()
        val mit = calc.calc(base.copy(employeeStock = heldPlan())).rows.last()
        assertTrue(mit.stock > 0.0, "Paketwert muss aufgebaut werden")
        assertTrue(mit.tot > ohne.tot, "Aktienpaket muss das Gesamtvermoegen erhoehen")
    }

    @Test
    fun `Abgabenlast senkt das Depot wenn ein Bruttogehalt gesetzt ist`() {
        val base = SimulationInput(years = 10, etfReturn = 7.0, employeeStock = heldPlan())
        val ohneSteuer = calc.calc(base.copy(grossSalary = 0.0)).rows.last()
        val mitSteuer = calc.calc(base.copy(grossSalary = 4_000.0)).rows.last()
        // Gleiches Paket, aber mit Brutto faellt Abgabenlast an → Depot (etf+tg) kleiner
        assertTrue(
            mitSteuer.etf + mitSteuer.tg < ohneSteuer.etf + ohneSteuer.tg,
            "Mit Bruttogehalt muss die Abgabenlast das Depot mindern",
        )
    }

    @Test
    fun `Verkauf als Auszahlung erhoeht entnommene Betraege`() {
        val base = SimulationInput(years = 10, etfReturn = 7.0)
        val plan = EmployeeStockPlan(
            grantType = "fixedAmount", grantValue = 5_000.0, grantFrequency = "yearly",
            sellIntervalMonths = 12, sellPercentPerEvent = 100.0,
            allocPortfolioPct = 0.0, allocTagesgeldPct = 0.0, allocPayoutPct = 100.0, expReturn = 7.0,
        )
        val last = calc.calc(base.copy(employeeStock = plan)).rows.last()
        assertTrue(last.withdrawn > 0.0, "Auszahlungsanteil muss als Entnahme verbucht werden")
        assertTrue(last.stock < 5_000.0, "Bei vollem Verkauf bleibt kaum Restbestand")
    }

    @Test
    fun `Verkauf ins Depot landet im ETF statt in der Auszahlung`() {
        val base = SimulationInput(years = 10, etfReturn = 7.0)
        val toEtf = EmployeeStockPlan(
            grantType = "fixedAmount", grantValue = 5_000.0, grantFrequency = "yearly",
            sellIntervalMonths = 12, sellPercentPerEvent = 100.0,
            allocPortfolioPct = 100.0, allocTagesgeldPct = 0.0, allocPayoutPct = 0.0, expReturn = 7.0,
        )
        val last = calc.calc(base.copy(employeeStock = toEtf)).rows.last()
        assertEquals(0.0, last.withdrawn, 1e-6, "Ohne Auszahlungsanteil keine Entnahme")
        // ETF-Wert deutlich groesser als ohne Paket
        val ohne = calc.calc(base).rows.last()
        assertTrue(last.etf > ohne.etf, "Depot-Anteil muss den ETF erhoehen")
    }

    @Test
    fun `Arbeitgeber-Match erhoeht das Paket und respektiert den Cap`() {
        val base = SimulationInput(years = 5, etfReturn = 0.0)
        val ohneMatch = calc.calc(base.copy(employeeStock = heldPlan())).rows.last()
        val mitMatch = calc.calc(
            base.copy(employeeStock = heldPlan().copy(employerMatchEnabled = true, employerMatchPercent = 50.0))
        ).rows.last()
        assertTrue(mitMatch.stock > ohneMatch.stock, "Matching muss das Paket vergroessern")

        val gedeckelt = calc.calc(
            base.copy(
                employeeStock = heldPlan().copy(
                    employerMatchEnabled = true, employerMatchPercent = 50.0, employerMatchCapAnnual = 100.0
                )
            )
        ).rows.last()
        assertTrue(gedeckelt.stock < mitMatch.stock, "Cap muss das Matching begrenzen")
    }

    @Test
    fun `percentOfGross rechnet gegen das Jahresbrutto`() {
        val base = SimulationInput(years = 5, etfReturn = 0.0, grossSalary = 5_000.0)
        val plan = EmployeeStockPlan(
            grantType = "percentOfGross", grantValue = 10.0, grantFrequency = "once",
            sellIntervalMonths = 1, sellPercentPerEvent = 0.0,
            allocPortfolioPct = 0.0, allocTagesgeldPct = 0.0, allocPayoutPct = 100.0, expReturn = 0.0,
        )
        // 10 % von 5000*12 = 6000 € einmalig, ohne Wachstum
        val first = calc.calc(base.copy(employeeStock = plan)).rows.first { it.month >= 1 }
        assertEquals(6_000.0, first.stock, 1.0, "10 %% vom Jahresbrutto = 6.000 €")
    }

    @Test
    fun `target-Goal liefert reachedMonth`() {
        val result = calc.calc(
            SimulationInput(years = 30, goals = listOf(Goal(id = 7, name = "Auto", type = "target", icon = "auto", amount = 50_000.0)))
        )
        val gp = result.goalProgress.first { it.id == 7 }
        assertTrue(gp.reachedMonth != null && gp.reachedMonth!! > 0, "Sparziel sollte erreicht werden")
    }
}
