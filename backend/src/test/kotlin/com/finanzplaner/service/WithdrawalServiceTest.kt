package com.finanzplaner.service

import com.finanzplaner.dto.WithdrawalInput
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class WithdrawalServiceTest {

    private val calc = WithdrawalService()

    @Test
    fun `Netto-Startentnahme entspricht der Zielrate`() {
        // Netto-Entnahme = Zielrate (4% von 500.000 / 12), unabhaengig von der Steuer-Hochrechnung.
        val r = calc.calc(WithdrawalInput())
        assertEquals(500000.0 * 0.04 / 12.0, r.initialMonthlyWithdrawalNominal, 1.0)
    }

    @Test
    fun `hohe Entnahmequote fuehrt zur Pleite`() {
        val r = calc.calc(
            WithdrawalInput(strategy = "fixed4pct", withdrawalRate = 12.0, expectedReturn = 3.0)
        )
        assertTrue(r.depletionAgeMedian != null, "12% Entnahme muss das Kapital aufbrauchen")
        assertTrue(!r.lastsUntilLifeExpectancy)
        assertTrue(r.depletionAgeMedian!! in 68..90)
    }

    // ── Steuer ───────────────────────────────────────────────────────────────────

    @Test
    fun `ohne Gewinn faellt keine Steuer an`() {
        // Kursrendite 0 (return == divYield) und keine Dividende -> Depot == Basis -> kein Gewinnanteil.
        val r = calc.calc(
            WithdrawalInput(expectedReturn = 0.0, dividendYield = 0.0, withdrawalRate = 4.0)
        )
        assertEquals(0.0, r.totalTaxNominal, 1e-6)
        // Ohne Steuer ist Netto-Entnahme exakt die Zielrate.
        assertEquals(500000.0 * 0.04 / 12.0, r.initialMonthlyWithdrawalNominal, 1.0)
    }

    @Test
    fun `hoher Gewinnanteil fuehrt zu spuerbarer Steuer`() {
        val r = calc.calc(
            WithdrawalInput(expectedReturn = 8.0, dividendYield = 0.0, withdrawalRate = 5.0)
        )
        assertTrue(r.totalTaxNominal > 1000.0, "Hoher Gewinnanteil muss spuerbar besteuert werden: ${r.totalTaxNominal}")
        // Netto-Entnahme bleibt auf Ziel; die Steuer wird zusaetzlich aus dem Depot getragen.
        assertEquals(500000.0 * 0.05 / 12.0, r.initialMonthlyWithdrawalNominal, 1.0)
    }

    @Test
    fun `Dividenden werden voll versteuert`() {
        // Kursrendite 0, aber 3% Dividende -> Dividendensteuer, auch ohne Substanzentnahme.
        val r = calc.calc(
            WithdrawalInput(expectedReturn = 3.0, dividendYield = 3.0, withdrawalRate = 0.0)
        )
        assertTrue(r.totalTaxNominal > 0.0, "Dividenden muessen versteuert werden")
    }

    // ── Shortfall / dynamic ────────────────────────────────────────────────────────

    @Test
    fun `dynamic - Einkommen unter Bedarf setzt Shortfall trotz nicht aufgebrauchtem Depot`() {
        val r = calc.calc(
            WithdrawalInput(
                strategy = "dynamic", startCapital = 100000.0, withdrawalRate = 4.0,
                expectedReturn = 4.0, dividendYield = 2.0, statutoryPension = 0.0, monthlyNeed = 3000.0
            )
        )
        assertEquals(null, r.depletionAgeMedian, "Dynamic kann das Depot nicht vollstaendig leeren")
        assertTrue(r.shortfallAgeMedian != null, "Einkommen liegt dauerhaft unter Bedarf -> Shortfall")
        assertTrue(!r.lastsUntilLifeExpectancy, "Shortfall muss 'reicht durch' widerlegen, auch ohne Pleite")
        val last = r.rows.last()
        assertTrue(last.depot > 0.0, "Dynamic-Depot bleibt erhalten")
    }

    @Test
    fun `gedecktes Einkommen setzt keinen Shortfall`() {
        // Hohe Rente deckt den Bedarf allein -> kein Shortfall.
        val r = calc.calc(
            WithdrawalInput(strategy = "dynamic", statutoryPension = 3000.0, monthlyNeed = 2000.0)
        )
        assertEquals(null, r.shortfallAgeMedian)
        assertTrue(r.lastsUntilLifeExpectancy)
    }

    // ── Dividenden-only vs. Entnahme ────────────────────────────────────────────────

    @Test
    fun `nur-Dividenden-Pfad zehrt das Depot nicht auf`() {
        // Kursrendite positiv (5% - 2% = 3%) -> unangetastetes Depot waechst ueber den Start.
        val r = calc.calc(WithdrawalInput(expectedReturn = 5.0, dividendYield = 2.0))
        val last = r.rows.last()
        assertEquals(null, r.depletionAgeDivOnly)
        assertTrue(last.depotDivOnly > r.rows.first().depotDivOnly, "Nur-Dividenden-Depot waechst")
    }

    @Test
    fun `Entnahme-Depot liegt stets unter dem nur-Dividenden-Depot`() {
        val r = calc.calc(WithdrawalInput(expectedReturn = 5.0, dividendYield = 2.0, withdrawalRate = 4.0))
        for (row in r.rows) {
            assertTrue(row.depot <= row.depotDivOnly + 1e-6, "Entnahme zehrt zusaetzlich Substanz: Alter ${row.age}")
        }
    }

    @Test
    fun `dividendYield steuert die Hoehe der Dividende`() {
        val low = calc.calc(WithdrawalInput(dividendYield = 1.0))
        val high = calc.calc(WithdrawalInput(dividendYield = 5.0))
        assertTrue(
            high.rows[1].divOnlyDividend > low.rows[1].divOnlyDividend,
            "Hoehere Dividendenrendite -> hoehere Netto-Dividende"
        )
    }

    // ── Bestehende Kennzahlen ────────────────────────────────────────────────────────

    @Test
    fun `Rentenluecke ist Bedarf minus Rente minus Netto-Dividende`() {
        val r = calc.calc(
            WithdrawalInput(monthlyNeed = 2000.0, statutoryPension = 1500.0, dividendYield = 0.0)
        )
        assertEquals(500.0, r.rentenluecke, 1.0)
    }

    @Test
    fun `gesetzliche Rente groesser als Bedarf ergibt keine Luecke`() {
        val r = calc.calc(WithdrawalInput(monthlyNeed = 1500.0, statutoryPension = 2000.0))
        assertEquals(0.0, r.rentenluecke, 1e-6)
    }

    @Test
    fun `Korridor - schlechter Pfad bricht frueher ein als der gute`() {
        val r = calc.calc(
            WithdrawalInput(strategy = "fixed4pct", withdrawalRate = 7.0, expectedReturn = 4.0, returnVolatility = 12.0)
        )
        val last = r.rows.last()
        assertTrue(last.depotLow <= last.depot + 1e-6, "Pessimistischer Pfad <= Median")
        assertTrue(last.depotHigh >= last.depot - 1e-6, "Optimistischer Pfad >= Median")
    }

    @Test
    fun `Bedarfsdeckung - mit Entnahme deckt mehr als nur Dividenden`() {
        val r = calc.calc(
            WithdrawalInput(startCapital = 400000.0, statutoryPension = 800.0, monthlyNeed = 2500.0, dividendYield = 2.0)
        )
        assertTrue(
            r.needCoverageRatio > r.needCoverageDivOnly,
            "Zusaetzliche Entnahme muss die Deckung erhoehen"
        )
        assertTrue(r.needCoverageDivOnly > 0.0)
    }

    @Test
    fun `realFactor zinst auf heutige Kaufkraft ab`() {
        val r = calc.calc(WithdrawalInput(yearsToRetirement = 25, inflationRate = 2.0))
        val first = r.rows.first()
        assertEquals(1.0 / Math.pow(1.02, 25.0), first.realFactor, 1e-6)
        assertTrue(r.rows.last().realFactor < first.realFactor, "Faktor sinkt ueber die Zeit weiter")
    }
}
