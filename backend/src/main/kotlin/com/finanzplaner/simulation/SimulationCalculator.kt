package com.finanzplaner.simulation

import kotlin.math.floor
import kotlin.math.max
import kotlin.math.pow

/**
 * Portierung von `legacy/js/simulation/calculator.js` (Funktion `calc`),
 * erweitert um feinere Chart-Aufloesung: bei kurzen Anlagehorizonten werden
 * Monats- bzw. Quartalsschritte ausgegeben statt Jahresschritten.
 */
object SimulationCalculator {

    private const val TAX_RATE = 0.26375 // 25% Abgeltungssteuer + 5,5% Soli

    /** Chart-Aufloesung: <=5 Jahre monatlich, <=12 Jahre quartalsweise, sonst jaehrlich. */
    fun stepMonthsFor(years: Int): Int = when {
        years <= 5 -> 1
        years <= 12 -> 3
        else -> 12
    }

    fun calc(s: SimulationInput): SimulationResult {
        val chartMonths = s.years * 12
        val stepMonths = stepMonthsFor(s.years)
        val runMonths = max(chartMonths, 100 * 12)
        val sortedStages = s.stages.sortedBy { it.year }

        val totalAnnualReturn = s.etfReturn / 100.0
        val priceReturn = if (s.type == "dist")
            max(0.0, totalAnnualReturn - s.divYield / 100.0)
        else
            totalAnnualReturn
        val mEtfPrice = (1 + priceReturn).pow(1.0 / 12.0) - 1
        val mTg = (1 + s.tgRate / 100.0).pow(1.0 / 12.0) - 1
        val mDivRate = s.divYield / 100.0 / 12.0

        val divGoalAmt = if (s.divThreshMode == "sparrate") s.savingsRate else s.divThreshAmt

        var etfVal = 0.0
        var tgVal = 0.0
        var invested = 0.0
        var divTotal = 0.0
        var withdrawn = 0.0
        var taxPaidTotal = 0.0
        var lastMonthlyDiv = 0.0
        var lastMonthlyDivNet = 0.0
        var yearlyPauschRemaining = if (s.taxEnabled && s.usePauschbetrag) s.pauschbetrag else 0.0

        val rows = ArrayList<SimulationRow>()
        rows.add(SimulationRow(0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0))

        var tgCapMonth: Int? = null
        var divGoalMonth: Int? = null
        var targetWealthMonth: Int? = null

        var m = 1
        while (m <= runMonths) {
            // Reset Sparer-Pauschbetrag zu Beginn jedes simulierten Jahres
            if (m > 1 && (m - 1) % 12 == 0 && s.taxEnabled && s.usePauschbetrag) {
                yearlyPauschRemaining = s.pauschbetrag
            }
            val yearsDone = floor((m - 1) / 12.0).toInt()
            var ec = s.etfAmount
            var tc = if (s.hasTg) s.tgAmount else 0.0
            for (st in sortedStages) {
                if (yearsDone >= st.year) {
                    ec = st.etfAmount
                    tc = if (s.hasTg) st.tgAmount else 0.0
                } else break
            }

            if (s.hasTg && s.hasCap && tgVal >= s.tgCap) {
                if (s.afterCap == "etf") ec += tc
                tc = 0.0
            }

            etfVal = etfVal * (1 + mEtfPrice) + ec

            if (s.type == "dist") {
                val div = etfVal * mDivRate
                divTotal += div
                lastMonthlyDiv = div

                var taxOnDiv = 0.0
                if (s.taxEnabled) {
                    val pauschApplied = minOf(div, yearlyPauschRemaining)
                    yearlyPauschRemaining -= pauschApplied
                    val taxable = div - pauschApplied
                    taxOnDiv = taxable * TAX_RATE
                    taxPaidTotal += taxOnDiv
                }
                val netDiv = div - taxOnDiv
                lastMonthlyDivNet = netDiv

                var reinvested: Double
                if (s.divThresh) {
                    if (s.divThreshMode == "full") {
                        if (netDiv >= s.divThreshAmt) {
                            withdrawn += netDiv
                            reinvested = 0.0
                        } else {
                            reinvested = baseReinv(s, netDiv)
                            withdrawn += netDiv - reinvested
                        }
                    } else {
                        if (netDiv >= s.savingsRate) {
                            reinvested = s.savingsRate
                            withdrawn += netDiv - s.savingsRate
                        } else {
                            reinvested = baseReinv(s, netDiv)
                            withdrawn += netDiv - reinvested
                        }
                    }
                } else {
                    reinvested = baseReinv(s, netDiv)
                    withdrawn += netDiv - reinvested
                }
                etfVal += reinvested
            }

            tgVal = tgVal * (1 + mTg) + tc
            invested += ec + tc

            if (s.hasTg && s.hasCap && tgCapMonth == null && tgVal >= s.tgCap) tgCapMonth = m
            if (s.type == "dist" && s.divThresh && divGoalMonth == null && etfVal * mDivRate >= divGoalAmt) divGoalMonth = m
            if (s.hasTargetWealth && targetWealthMonth == null && etfVal + tgVal >= s.targetWealth) targetWealthMonth = m

            if (m <= chartMonths && m % stepMonths == 0) {
                rows.add(
                    SimulationRow(
                        month = m,
                        yr = m / 12.0,
                        etf = etfVal,
                        tg = tgVal,
                        inv = invested,
                        div = divTotal,
                        withdrawn = withdrawn,
                        taxPaid = taxPaidTotal,
                        lastMonthlyDiv = lastMonthlyDiv,
                        lastMonthlyDivNet = lastMonthlyDivNet,
                        tot = etfVal + tgVal,
                    )
                )
            }

            if (m > chartMonths) {
                val allDone =
                    (!s.hasTg || !s.hasCap || tgCapMonth != null) &&
                    (!(s.type == "dist" && s.divThresh) || divGoalMonth != null) &&
                    (!s.hasTargetWealth || targetWealthMonth != null)
                if (allDone) break
            }
            m++
        }

        if (rows.isNotEmpty()) {
            val last = rows[rows.size - 1]
            rows[rows.size - 1] = last.copy(
                lastMonthlyDiv = lastMonthlyDiv,
                lastMonthlyDivNet = lastMonthlyDivNet,
            )
        }

        return SimulationResult(rows, stepMonths, tgCapMonth, divGoalMonth, targetWealthMonth)
    }

    private fun baseReinv(s: SimulationInput, div: Double): Double = when (s.reinv) {
        "full" -> div
        "partial" -> div * s.reinvRatio / 100.0
        else -> 0.0
    }
}
