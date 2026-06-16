package com.finanzplaner.service

import com.finanzplaner.dto.WithdrawalInput
import com.finanzplaner.dto.WithdrawalResult
import com.finanzplaner.dto.WithdrawalRow
import org.springframework.stereotype.Service
import kotlin.math.max
import kotlin.math.pow
import kotlin.math.roundToInt

/**
 * Projiziert die Entnahmephase ab Renteneintritt ueber drei konstante Rendite-Pfade
 * (pessimistisch / erwartet / optimistisch) als Korridor.
 *
 * Steuer- und Dividendenlogik analog zur Ansparphase (SimulationService):
 * Dividenden mindern die Kursrendite (Kursrendite = Gesamtrendite − Dividendenrendite)
 * und werden voll versteuert; Substanzentnahmen werden nur auf den proportionalen
 * Gewinnanteil versteuert. Abgeltungssteuer 26,375 %, Teilfreistellung 30 %.
 *
 * Pro Pfad werden zwei Einkommens-Szenarien gerechnet:
 *  - "nur Dividenden":  Depot bleibt unangetastet, Einkommen = Rente + Netto-Dividende.
 *  - "mit Entnahme":    zusaetzlich Netto-Substanzentnahme nach gewaehlter Strategie.
 */
@Service
class WithdrawalService {

    companion object {
        private const val TAX_RATE = 0.26375           // 25% Abgeltungssteuer + 5,5% Soli
        private const val TEILFREISTELLUNG_RATE = 0.30 // 30 % steuerfrei bei Aktien-ETFs
        private const val TF_FACTOR = 1.0 - TEILFREISTELLUNG_RATE
    }

    fun stepMonthsFor(years: Int): Int = when {
        years <= 5 -> 1
        years <= 12 -> 3
        else -> 12
    }

    private class Path(
        val depot: DoubleArray,            // Entnahme-Strategie
        val depotDivOnly: DoubleArray,     // "nur Dividenden", Depot unangetastet
        val withdrawalNet: DoubleArray,    // Netto-Substanzentnahme
        val divNet: DoubleArray,           // Netto-Dividende, Entnahme-Pfad
        val divOnlyNet: DoubleArray,       // Netto-Dividende, "nur Dividenden"-Pfad
        val taxCum: DoubleArray,           // kumulierte Steuer (nominal), Entnahme-Pfad
        val depletionMonth: Int?,          // Entnahme-Depot aufgebraucht
        val depletionMonthDivOnly: Int?,   // "nur Dividenden"-Depot aufgebraucht
        val shortfallMonth: Int?,          // Einkommen faellt dauerhaft unter Bedarf
        val taxTotalNominal: Double,
        val taxTotalReal: Double,
    )

    fun calc(s: WithdrawalInput): WithdrawalResult {
        val retYears = max(0, s.lifeExpectancy - s.retirementAge)
        val months = retYears * 12
        val stepMonths = stepMonthsFor(retYears)
        val infl = s.inflationRate / 100.0
        val divYFrac = s.dividendYield / 100.0
        val realFactorAt = { month: Int -> 1.0 / (1.0 + infl).pow(s.yearsToRetirement + month / 12.0) }

        // Rendite-Korridor: erwartet ± ~0,7 σ als pragmatische Bandbreite.
        val offset = s.returnVolatility / 100.0 * 0.7
        val rMed = s.expectedReturn / 100.0
        val rLow = max(-0.6, rMed - offset)
        val rHigh = rMed + offset

        val pensionAt = { month: Int ->
            s.statutoryPension * (1.0 + infl).pow(s.yearsToRetirement + (month - 1).coerceAtLeast(0) / 12.0)
        }
        val needAt = { month: Int ->
            s.monthlyNeed * (1.0 + infl).pow(s.yearsToRetirement + (month - 1).coerceAtLeast(0) / 12.0)
        }

        fun run(r: Double): Path {
            // Kursrendite = Gesamtrendite − Dividendenrendite (wie Ansparphase, type "dist").
            val priceAnnual = max(-0.99, r - divYFrac)
            val mPrice = (1.0 + priceAnnual).pow(1.0 / 12.0) - 1.0
            val mDivRate = divYFrac / 12.0

            val depot = DoubleArray(months + 1)
            val depotDO = DoubleArray(months + 1)
            val wdNet = DoubleArray(months + 1)
            val divNet = DoubleArray(months + 1)
            val divOnlyNet = DoubleArray(months + 1)
            val taxCum = DoubleArray(months + 1)
            depot[0] = s.startCapital
            depotDO[0] = s.startCapital

            var d = s.startCapital            // Entnahme-Pfad
            var dDO = s.startCapital          // "nur Dividenden"-Pfad
            var basis = s.startCapital        // Kostenbasis fuer den Gewinnanteil (Entnahme-Pfad)
            var taxRunning = 0.0
            var taxRunningReal = 0.0
            var depletion: Int? = null
            var depletionDO: Int? = null

            for (m in 1..months) {
                val yearsIntoRet = (m - 1) / 12.0
                val rf = realFactorAt(m)

                // --- "nur Dividenden": Kurswachstum, Dividende wird ausgeschuettet (mindert NAV nicht zusaetzlich) ---
                dDO *= (1.0 + mPrice)
                val grossDivDO = max(0.0, dDO * mDivRate)
                val netDivDO = grossDivDO - grossDivDO * TF_FACTOR * TAX_RATE
                if (dDO <= 0.0 && depletionDO == null) { dDO = 0.0; depletionDO = m }
                depotDO[m] = dDO
                divOnlyNet[m] = netDivDO

                // --- "mit Entnahme": Kurswachstum, Dividende (voll versteuert), dann Substanzentnahme ---
                d *= (1.0 + mPrice)
                val grossDiv = max(0.0, d * mDivRate)
                val taxDiv = grossDiv * TF_FACTOR * TAX_RATE
                val netDiv = grossDiv - taxDiv
                taxRunning += taxDiv
                taxRunningReal += taxDiv * rf

                // Netto-Zielentnahme nach Strategie (das, was nach Steuer im Einkommen ankommen soll).
                val netTargetW = when (s.strategy) {
                    "dynamic" -> max(0.0, d) * (s.withdrawalRate / 100.0) / 12.0
                    else -> s.withdrawalRate / 100.0 * s.startCapital / 12.0 * (1.0 + infl).pow(yearsIntoRet)
                }
                // Gewinnanteil proportional; Brutto wird so erhoeht, dass Netto = Ziel.
                val gainFraction = if (d > 0.0) max(0.0, 1.0 - basis / d) else 0.0
                val taxFactor = gainFraction * TF_FACTOR * TAX_RATE
                val grossTarget = if (taxFactor < 1.0) netTargetW / (1.0 - taxFactor) else netTargetW
                val grossW = minOf(max(0.0, grossTarget), max(0.0, d))
                val taxW = grossW * taxFactor
                val netW = grossW - taxW
                if (d > 0.0) basis -= basis * (grossW / d)   // Kostenbasis sinkt anteilig zur Entnahme
                d -= grossW
                taxRunning += taxW
                taxRunningReal += taxW * rf
                if (d <= 0.0 && depletion == null) { d = 0.0; depletion = m }

                depot[m] = d
                wdNet[m] = netW
                divNet[m] = netDiv
                taxCum[m] = taxRunning
            }

            // Shortfall: letzter Monat mit gedecktem Bedarf -> ab dem Folgemonat dauerhafte Unterdeckung.
            var lastCovered = 0
            for (m in 1..months) {
                val income = pensionAt(m) + divNet[m] + wdNet[m]
                if (income + 1e-6 >= needAt(m)) lastCovered = m
            }
            val shortfall = if (months > 0 && lastCovered < months) lastCovered + 1 else null

            return Path(
                depot, depotDO, wdNet, divNet, divOnlyNet, taxCum,
                depletion, depletionDO, shortfall, taxRunning, taxRunningReal,
            )
        }

        val med = run(rMed)
        val low = run(rLow)
        val high = run(rHigh)

        val rows = ArrayList<WithdrawalRow>()
        rows.add(
            WithdrawalRow(
                month = 0, yr = 0.0, age = s.retirementAge.toDouble(),
                depot = s.startCapital, depotLow = s.startCapital, depotHigh = s.startCapital,
                depotDivOnly = s.startCapital,
                withdrawal = 0.0, pension = pensionAt(1), dividend = 0.0, divOnlyDividend = 0.0,
                need = needAt(1), tax = 0.0, realFactor = realFactorAt(0),
            )
        )
        for (m in 1..months) {
            if (m % stepMonths != 0 && m != months) continue
            rows.add(
                WithdrawalRow(
                    month = m,
                    yr = m / 12.0,
                    age = s.retirementAge + m / 12.0,
                    depot = med.depot[m],
                    depotLow = low.depot[m],
                    depotHigh = high.depot[m],
                    depotDivOnly = med.depotDivOnly[m],
                    withdrawal = med.withdrawalNet[m],
                    pension = pensionAt(m),
                    dividend = med.divNet[m],
                    divOnlyDividend = med.divOnlyNet[m],
                    need = needAt(m),
                    tax = med.taxCum[m],
                    realFactor = realFactorAt(m),
                )
            )
        }

        val ageOf = { month: Int? -> month?.let { (s.retirementAge + it / 12.0).roundToInt() } }

        val rf0 = realFactorAt(0)
        val initialWdNetNominal = if (months > 0) med.withdrawalNet[1] else 0.0
        val initialWdNetReal = initialWdNetNominal * rf0
        val initialDivNetReal = (if (months > 0) med.divNet[1] else 0.0) * rf0
        val initialDivOnlyReal = (if (months > 0) med.divOnlyNet[1] else 0.0) * rf0
        val pensionReal = pensionAt(1) * rf0  // ≈ heutige Rente

        val incomeDivOnlyNominal = pensionAt(1) + (if (months > 0) med.divOnlyNet[1] else 0.0)
        val incomeWithdrawalNominal = incomeDivOnlyNominal - (if (months > 0) med.divOnlyNet[1] else 0.0) +
            (if (months > 0) med.divNet[1] else 0.0) + initialWdNetNominal
        val incomeDivOnlyReal = pensionReal + initialDivOnlyReal
        val incomeWithdrawalReal = pensionReal + initialDivNetReal + initialWdNetReal

        val coverageWithdrawal = if (s.monthlyNeed > 0.0) incomeWithdrawalReal / s.monthlyNeed else 1.0
        val coverageDivOnly = if (s.monthlyNeed > 0.0) incomeDivOnlyReal / s.monthlyNeed else 1.0

        return WithdrawalResult(
            rows = rows,
            stepMonths = stepMonths,
            rentenluecke = max(0.0, s.monthlyNeed - pensionReal - initialDivNetReal),
            initialMonthlyWithdrawalNominal = initialWdNetNominal,
            initialMonthlyWithdrawalReal = initialWdNetReal,
            initialIncomeDivOnlyNominal = incomeDivOnlyNominal,
            initialIncomeDivOnlyReal = incomeDivOnlyReal,
            initialIncomeWithdrawalNominal = incomeWithdrawalNominal,
            initialIncomeWithdrawalReal = incomeWithdrawalReal,
            initialPensionNominal = pensionAt(1),
            initialPensionReal = pensionReal,
            initialDividendNominal = if (months > 0) med.divNet[1] else 0.0,
            initialDividendReal = initialDivNetReal,
            initialDivOnlyDividendNominal = if (months > 0) med.divOnlyNet[1] else 0.0,
            initialDivOnlyDividendReal = initialDivOnlyReal,
            needNominal = needAt(1),
            needReal = needAt(1) * rf0,
            depletionAgeMedian = ageOf(med.depletionMonth),
            depletionAgeWorst = ageOf(low.depletionMonth),
            depletionAgeBest = ageOf(high.depletionMonth),
            depletionAgeDivOnly = ageOf(med.depletionMonthDivOnly),
            shortfallAgeMedian = ageOf(med.shortfallMonth),
            shortfallAgeWorst = ageOf(low.shortfallMonth),
            shortfallAgeBest = ageOf(high.shortfallMonth),
            lastsUntilLifeExpectancy = med.depletionMonth == null && med.shortfallMonth == null,
            needCoverageRatio = coverageWithdrawal,
            needCoverageDivOnly = coverageDivOnly,
            totalTaxNominal = med.taxTotalNominal,
            totalTaxReal = med.taxTotalReal,
        )
    }
}
