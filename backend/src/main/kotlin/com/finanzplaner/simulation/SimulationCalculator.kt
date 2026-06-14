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
    private const val TEILFREISTELLUNG_RATE = 0.30 // 30 % steuerfrei bei Aktien-ETFs
    private const val BASISERTRAG_FACTOR = 0.70    // 70 %-Faktor des Basisertrags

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

        // Ziele, Kaeufe und Gruendungen
        val targetGoals = s.goals.filter { it.type == "target" }
        val eventGoals = s.goals.filter { it.type == "purchase" || it.type == "business" }
        val mBizRate = s.goals.filter { it.type == "business" }
            .associate { it.id to ((1 + it.annualReturn / 100.0).pow(1.0 / 12.0) - 1) }
        val bizVals = HashMap<Int, Double>()                 // aktive Firmenwerte: id -> Wert
        val appliedEvents = HashSet<Int>()                   // bereits ausgeloeste Ereignisse
        val goalReached = HashMap<Int, Int?>()               // target-id -> erreichter Monat
        targetGoals.forEach { goalReached[it.id] = null }

        var etfVal = 0.0
        var tgVal = 0.0
        var invested = 0.0
        var divTotal = 0.0
        var withdrawn = 0.0
        var taxPaidTotal = 0.0
        var lastMonthlyDiv = 0.0
        var lastMonthlyDivNet = 0.0
        var yearlyPauschRemaining = if (s.taxEnabled && s.usePauschbetrag) s.pauschbetrag else 0.0
        var etfValYearStart = 0.0
        var divThisYear = 0.0
        val tfFactor = if (s.teilfreistellung) 1.0 - TEILFREISTELLUNG_RATE else 1.0

        val rows = ArrayList<SimulationRow>()
        rows.add(SimulationRow(0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0))

        var tgCapMonth: Int? = null
        var divGoalMonth: Int? = null
        var targetWealthMonth: Int? = null

        var m = 1
        while (m <= runMonths) {
            // Beginn eines neuen Simulationsjahres
            if ((m - 1) % 12 == 0) {
                etfValYearStart = etfVal
                divThisYear = 0.0
                if (m > 1 && s.taxEnabled && s.usePauschbetrag) {
                    yearlyPauschRemaining = s.pauschbetrag
                }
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
                divThisYear += div
                lastMonthlyDiv = div

                var taxOnDiv = 0.0
                if (s.taxEnabled) {
                    // Teilfreistellung mindert den steuerpflichtigen Anteil, danach Pauschbetrag
                    var taxable = div * tfFactor
                    val pauschApplied = minOf(taxable, yearlyPauschRemaining)
                    yearlyPauschRemaining -= pauschApplied
                    taxable -= pauschApplied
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

            // Vorabpauschale am Jahresende (Basisertrag = Depotwert zu Jahresbeginn x Basiszins x 70%,
            // gedeckelt auf den realen Wertzuwachs, gemindert um Ausschuettungen des Jahres)
            if (s.taxEnabled && s.vorabpauschale && m % 12 == 0 && etfValYearStart > 0) {
                val basisertrag = etfValYearStart * (s.basiszins / 100.0) * BASISERTRAG_FACTOR
                val priceGainYear = etfValYearStart * ((1 + mEtfPrice).pow(12) - 1)
                var vorab = minOf(basisertrag, max(0.0, priceGainYear))
                vorab = max(0.0, vorab - divThisYear)
                if (vorab > 0.0) {
                    var taxable = vorab * tfFactor
                    val pauschApplied = minOf(taxable, yearlyPauschRemaining)
                    yearlyPauschRemaining -= pauschApplied
                    taxable -= pauschApplied
                    val taxVorab = taxable * TAX_RATE
                    etfVal -= taxVorab
                    taxPaidTotal += taxVorab
                }
            }

            // Bestehende Firmenwerte verzinsen
            for ((id, rate) in mBizRate) {
                bizVals[id]?.let { bizVals[id] = it * (1 + rate) }
            }
            // Einmalige Ereignisse ausloesen (Kauf / Gruendung) zu Beginn des Ereignisjahres
            for (g in eventGoals) {
                if (g.id in appliedEvents || m != g.year * 12 + 1) continue
                appliedEvents.add(g.id)
                val fromTg = minOf(tgVal, g.amount)
                tgVal -= fromTg
                etfVal = max(0.0, etfVal - (g.amount - fromTg))
                if (g.type == "business") bizVals[g.id] = g.amount
            }
            val bizSum = bizVals.values.sum()

            if (s.hasTg && s.hasCap && tgCapMonth == null && tgVal >= s.tgCap) tgCapMonth = m
            if (s.type == "dist" && s.divThresh && divGoalMonth == null && etfVal * mDivRate >= divGoalAmt) divGoalMonth = m
            if (s.hasTargetWealth && targetWealthMonth == null && etfVal + tgVal + bizSum >= s.targetWealth) targetWealthMonth = m
            for (g in targetGoals) {
                if (goalReached[g.id] == null && etfVal + tgVal + bizSum >= g.amount) goalReached[g.id] = m
            }

            if (m <= chartMonths && m % stepMonths == 0) {
                rows.add(
                    SimulationRow(
                        month = m,
                        yr = m / 12.0,
                        etf = etfVal,
                        tg = tgVal,
                        biz = bizSum,
                        inv = invested,
                        div = divTotal,
                        withdrawn = withdrawn,
                        taxPaid = taxPaidTotal,
                        lastMonthlyDiv = lastMonthlyDiv,
                        lastMonthlyDivNet = lastMonthlyDivNet,
                        tot = etfVal + tgVal + bizSum,
                    )
                )
            }

            if (m > chartMonths) {
                val allDone =
                    (!s.hasTg || !s.hasCap || tgCapMonth != null) &&
                    (!(s.type == "dist" && s.divThresh) || divGoalMonth != null) &&
                    (!s.hasTargetWealth || targetWealthMonth != null) &&
                    targetGoals.all { goalReached[it.id] != null } &&
                    eventGoals.all { it.id in appliedEvents }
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

        val goalProgress = targetGoals.map { GoalProgress(it.id, goalReached[it.id]) }
        return SimulationResult(rows, stepMonths, tgCapMonth, divGoalMonth, targetWealthMonth, goalProgress)
    }

    private fun baseReinv(s: SimulationInput, div: Double): Double = when (s.reinv) {
        "full" -> div
        "partial" -> div * s.reinvRatio / 100.0
        else -> 0.0
    }
}
