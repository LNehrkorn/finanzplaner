package com.finanzplaner.service

import com.finanzplaner.dto.GoalProgress
import com.finanzplaner.dto.SimBandPoint
import com.finanzplaner.dto.SimulationInput
import com.finanzplaner.dto.SimulationResult
import com.finanzplaner.dto.SimulationRow
import org.springframework.stereotype.Service
import java.util.Random
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.pow
import kotlin.math.roundToInt

/**
 * Portierung von `legacy/js/simulation/calculator.js` (Funktion `calc`),
 * erweitert um feinere Chart-Aufloesung: bei kurzen Anlagehorizonten werden
 * Monats- bzw. Quartalsschritte ausgegeben statt Jahresschritten.
 */
@Service
class SimulationService(private val careerService: CareerService) {

    companion object {
        private const val TAX_RATE = 0.26375 // 25% Abgeltungssteuer + 5,5% Soli
        private const val TEILFREISTELLUNG_RATE = 0.30 // 30 % steuerfrei bei Aktien-ETFs
        private const val BASISERTRAG_FACTOR = 0.70    // 70 %-Faktor des Basisertrags
    }

    /** Chart-Aufloesung: <=5 Jahre monatlich, <=12 Jahre quartalsweise, sonst jaehrlich. */
    fun stepMonthsFor(years: Int): Int = when {
        years <= 5 -> 1
        years <= 12 -> 3
        else -> 12
    }

    /**
     * @param annualReturns optionale Jahresrendite-Sequenz (% p.a.) statt der festen [SimulationInput.etfReturn];
     *        kuerzere Listen werden mit dem letzten Wert fortgeschrieben. Wird vom Monte-Carlo genutzt.
     */
    fun calc(s: SimulationInput, annualReturns: List<Double>? = null): SimulationResult {
        val chartMonths = s.years * 12
        val stepMonths = stepMonthsFor(s.years)
        val runMonths = max(chartMonths, 100 * 12)
        val sortedStages = s.stages.sortedBy { it.year }

        // Monatlicher Kurszuwachs fuer eine gegebene Jahresrendite (bei "dist" um die Dividende gemindert).
        fun monthlyPriceFor(annualPct: Double): Double {
            val tot = annualPct / 100.0
            val pr = if (s.type == "dist") max(0.0, tot - s.divYield / 100.0) else tot
            return (1 + pr).pow(1.0 / 12.0) - 1
        }
        fun annualReturnFor(year: Int): Double =
            annualReturns?.let { if (it.isEmpty()) s.etfReturn else it.getOrElse(year) { _ -> it.last() } } ?: s.etfReturn

        var mEtfPrice = monthlyPriceFor(annualReturnFor(0))
        val mTg = (1 + s.tgRate / 100.0).pow(1.0 / 12.0) - 1
        val mDivRate = s.divYield / 100.0 / 12.0
        val inflRate = s.inflationRate / 100.0
        // Abzinsung auf heutige Kaufkraft: nominaler Monat m entspricht m/12 Jahren Inflation.
        fun realFactorAt(month: Int): Double = 1.0 / (1.0 + inflRate).pow(month / 12.0)

        val divGoalAmt = if (s.divThreshMode == "sparrate") s.savingsRate else s.divThreshAmt

        // Ziele, Kaeufe und Gruendungen
        val targetGoals = s.goals.filter { it.type == "target" }
        val eventGoals = s.goals.filter { it.type == "purchase" || it.type == "business" }
        val mBizRate = s.goals.filter { it.type == "business" }
            .associate { it.id to ((1 + it.annualReturn / 100.0).pow(1.0 / 12.0) - 1) }
        val bizVals = HashMap<Int, Double>()                 // aktive Firmenwerte: id -> Wert

        // Mitarbeiteraktien-Paket
        val esp = s.employeeStock
        val mStockRate = esp?.let { (1 + it.expReturn / 100.0).pow(1.0 / 12.0) - 1 } ?: 0.0
        var stockVal = 0.0
        var matchThisYear = 0.0
        val appliedEvents = HashSet<Int>()                   // bereits ausgeloeste Ereignisse
        val goalReached = HashMap<Int, Int?>()               // target-id -> erreichter Monat
        targetGoals.forEach { goalReached[it.id] = null }

        var etfVal = s.startCapital      // vorhandene Rücklagen seed das ETF-Depot
        var tgVal = 0.0
        var invested = s.startCapital    // zaehlen als eingelegtes Kapital, nicht als Gewinn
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
        rows.add(SimulationRow(0, 0.0, s.startCapital, 0.0, 0.0, 0.0, s.startCapital, 0.0, 0.0, 0.0, 0.0, 0.0, s.startCapital))

        var tgCapMonth: Int? = null
        var divGoalMonth: Int? = null
        var targetWealthMonth: Int? = null

        var m = 1
        while (m <= runMonths) {
            // Beginn eines neuen Simulationsjahres
            if ((m - 1) % 12 == 0) {
                etfValYearStart = etfVal
                divThisYear = 0.0
                matchThisYear = 0.0
                mEtfPrice = monthlyPriceFor(annualReturnFor((m - 1) / 12))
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

            // Sonderzahlungen (Erbe, Bonus, Anschaffung) im jeweiligen Monat anwenden.
            // Trigger-Monat = year*12 + month + 1 (1-indexiert), wiederkehrend im Abstand intervalMonths.
            for (f in s.specialFlows) {
                val start = f.year * 12 + f.month + 1
                val hit = if (f.recurring) {
                    val step = max(1, f.intervalMonths)
                    m >= start && m <= chartMonths && (m - start) % step == 0
                } else {
                    m == start
                }
                if (!hit) continue
                if (f.amount >= 0) {
                    // Zufluss erhoeht Depot und eingezahltes Kapital (kein Kursgewinn).
                    etfVal += f.amount
                    invested += f.amount
                } else {
                    // Abfluss: zuerst Tagesgeld, dann ETF (wie ein purchase-Goal).
                    val need = -f.amount
                    val fromTg = minOf(tgVal, need)
                    tgVal -= fromTg
                    etfVal = max(0.0, etfVal - (need - fromTg))
                }
            }
            // Mitarbeiteraktien: Wachstum, Zuteilung (geldwerter Vorteil), Abgabenlast, Verkauf
            if (esp != null && m <= chartMonths) {
                stockVal *= (1 + mStockRate)

                // Zuteilungswert G dieses Monats gemaess Turnus
                val isGrantMonth = when (esp.grantFrequency) {
                    "once" -> m == 1
                    "yearly" -> (m - 1) % 12 == 0
                    else -> true // "monthly"
                }
                if (isGrantMonth) {
                    val annualGross = s.grossSalary * 12.0
                    val grant = when (esp.grantType) {
                        "percentOfGross" ->
                            if (esp.grantFrequency == "monthly") esp.grantValue / 100.0 * annualGross / 12.0
                            else esp.grantValue / 100.0 * annualGross
                        else -> esp.grantValue // "fixedAmount" — Betrag je Event
                    }.coerceAtLeast(0.0)

                    // Arbeitgeber-Match (gedeckelt auf employerMatchCapAnnual pro Jahr)
                    var match = 0.0
                    if (esp.employerMatchEnabled) {
                        match = grant * esp.employerMatchPercent / 100.0
                        esp.employerMatchCapAnnual?.let { cap ->
                            match = match.coerceAtMost(max(0.0, cap - matchThisYear))
                        }
                        matchThisYear += match
                    }

                    stockVal += grant + match

                    // Abgabenlast auf den geldwerten Vorteil (volle Steuerpflicht) — Cash-Abfluss:
                    // zuerst Tagesgeld, dann ETF (Semantik eines negativen SpecialFlow).
                    val taxable = grant + match
                    if (s.grossSalary > 0 && taxable > 0) {
                        val burden = taxable -
                            (careerService.grossToNetD(s.grossSalary + taxable) - careerService.grossToNetD(s.grossSalary))
                        if (burden > 0) {
                            val fromTg = minOf(tgVal, burden)
                            tgVal -= fromTg
                            etfVal = max(0.0, etfVal - (burden - fromTg))
                        }
                    }
                }

                // Verkauf: sofort bei Zuteilung (Intervall 0) oder im Verkaufsintervall
                val isSellMonth =
                    if (esp.sellIntervalMonths <= 0) isGrantMonth
                    else m % esp.sellIntervalMonths == 0
                if (isSellMonth && stockVal > 0) {
                    val sold = stockVal * esp.sellPercentPerEvent / 100.0
                    stockVal -= sold
                    etfVal += sold * esp.allocPortfolioPct / 100.0   // bewusst nicht zu invested → bleibt Gewinn
                    tgVal += sold * esp.allocTagesgeldPct / 100.0
                    withdrawn += sold * esp.allocPayoutPct / 100.0
                }
            }

            val bizSum = bizVals.values.sum()

            if (s.hasTg && s.hasCap && tgCapMonth == null && tgVal >= s.tgCap) tgCapMonth = m
            if (s.type == "dist" && s.divThresh && divGoalMonth == null && etfVal * mDivRate >= divGoalAmt) divGoalMonth = m
            if (s.hasTargetWealth && targetWealthMonth == null && etfVal + tgVal + bizSum + stockVal >= s.targetWealth) targetWealthMonth = m
            for (g in targetGoals) {
                if (goalReached[g.id] == null && etfVal + tgVal + bizSum + stockVal >= g.amount) goalReached[g.id] = m
            }

            if (m <= chartMonths && m % stepMonths == 0) {
                rows.add(
                    SimulationRow(
                        month = m,
                        yr = m / 12.0,
                        etf = etfVal,
                        tg = tgVal,
                        biz = bizSum,
                        stock = stockVal,
                        inv = invested,
                        div = divTotal,
                        withdrawn = withdrawn,
                        taxPaid = taxPaidTotal,
                        lastMonthlyDiv = lastMonthlyDiv,
                        lastMonthlyDivNet = lastMonthlyDivNet,
                        tot = etfVal + tgVal + bizSum + stockVal,
                        realFactor = realFactorAt(m),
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

    /**
     * Monte-Carlo-Band fuer die Gesamtvermoegens-Prognose: [runs] Laeufe mit normalverteilten
     * Jahresrenditen (Mittel = [SimulationInput.etfReturn], Streuung = [SimulationInput.returnStdDev])
     * und identischer Spar-/Steuer-/Ziel-Logik. Ausgabe als 10./50./90.-Perzentil je Chart-Monat.
     * Fester Seed → stabile, nicht flackernde Bandkurve.
     */
    fun computeBands(s: SimulationInput, months: List<Int>, runs: Int = 400, seed: Long = 42L): List<SimBandPoint> {
        if (months.isEmpty()) return emptyList()
        val rnd = Random(seed)
        val samples = Array(months.size) { DoubleArray(runs) }
        for (r in 0 until runs) {
            val ar = List(max(1, s.years)) { max(-90.0, s.etfReturn + rnd.nextGaussian() * s.returnStdDev) }
            val res = calc(s, ar)
            val byMonth = HashMap<Int, Double>(res.rows.size * 2)
            for (row in res.rows) byMonth[row.month] = row.tot
            for (i in months.indices) samples[i][r] = byMonth[months[i]] ?: 0.0
        }
        fun pct(sorted: DoubleArray, p: Int): Double {
            val idx = ((p / 100.0) * (sorted.size - 1)).roundToInt().coerceIn(0, sorted.size - 1)
            return sorted[idx]
        }
        return months.indices.map { i ->
            val arr = samples[i]; arr.sort()
            SimBandPoint(months[i], pct(arr, 10), pct(arr, 50), pct(arr, 90))
        }
    }

    private fun baseReinv(s: SimulationInput, div: Double): Double = when (s.reinv) {
        "full" -> div
        "partial" -> div * s.reinvRatio / 100.0
        else -> 0.0
    }
}
