package com.finanzplaner.service

import com.finanzplaner.dto.CalendarMonth
import com.finanzplaner.dto.CalendarPayout
import com.finanzplaner.dto.PortfolioRow
import com.finanzplaner.dto.PortfolioSimResult
import com.finanzplaner.model.Holding
import com.finanzplaner.model.Portfolio
import com.finanzplaner.repository.PortfolioRepository
import org.springframework.stereotype.Service
import kotlin.math.max
import kotlin.math.pow

/**
 * Laedt das Depot des Nutzers (ueber [PortfolioRepository]) und simuliert
 * Wachstum + Ausschuettungs-Kalender.
 */
@Service
class PortfolioService(
    private val repo: PortfolioRepository,
    private val simulation: SimulationService,
) {

    fun load(): Portfolio = repo.load()

    fun save(portfolio: Portfolio): Portfolio = repo.save(portfolio)

    fun simulate(portfolio: Portfolio, years: Int): PortfolioSimResult {
        val clampedYears = years.coerceIn(1, 50)
        val months = clampedYears * 12
        val stepMonths = simulation.stepMonthsFor(clampedYears)

        val holdings = portfolio.holdings
        val values = holdings.associate { it.id to it.value }.toMutableMap()
        var invested = holdings.sumOf { it.value }
        var dividends = 0.0

        // Preisrendite: bei Ausschuettern waechst der Kurs um (Gesamtrendite - Dividende)
        val monthlyPrice = holdings.associate { h ->
            val priceReturn = if (h.acc) h.expReturn else max(0.0, h.expReturn - h.divYield)
            h.id to ((1 + priceReturn / 100.0).pow(1.0 / 12.0) - 1)
        }

        val rows = ArrayList<PortfolioRow>()
        rows.add(PortfolioRow(0, 0.0, values.values.sum(), invested, 0.0, HashMap(values)))

        for (m in 1..months) {
            val calMonth = (m - 1) % 12 + 1
            for (h in holdings) {
                var v = values.getValue(h.id)
                v = v * (1 + monthlyPrice.getValue(h.id)) + h.monthlyContribution
                // Ausschuettung in den gepflegten Zahlmonaten (anteilig je Termin)
                if (!h.acc && h.divYield > 0 && h.payoutMonths.isNotEmpty() && calMonth in h.payoutMonths) {
                    dividends += v * (h.divYield / 100.0) / h.payoutMonths.size
                }
                values[h.id] = v
                invested += h.monthlyContribution
            }
            if (m % stepMonths == 0) {
                rows.add(PortfolioRow(m, m / 12.0, values.values.sum(), invested, dividends, HashMap(values)))
            }
        }

        val calendar = buildCalendar(holdings) { it.value }
        val endValues = rows.last().values
        val endCalendar = buildCalendar(holdings) { endValues[it.id] ?: 0.0 }

        return PortfolioSimResult(
            rows = rows,
            stepMonths = stepMonths,
            calendar = calendar,
            annualDividends = calendar.sumOf { it.total },
            endAnnualDividends = endCalendar.sumOf { it.total },
        )
    }

    /** 12-Monats-Auszahlungskalender auf Basis einer Wert-Funktion je Holding. */
    fun buildCalendar(holdings: List<Holding>, valueOf: (Holding) -> Double): List<CalendarMonth> =
        (1..12).map { month ->
            val payouts = holdings
                .filter { !it.acc && it.divYield > 0 && month in it.payoutMonths }
                .map { h ->
                    CalendarPayout(h.id, h.name, valueOf(h) * (h.divYield / 100.0) / h.payoutMonths.size)
                }
            CalendarMonth(month, payouts.sumOf { it.amount }, payouts)
        }
}
