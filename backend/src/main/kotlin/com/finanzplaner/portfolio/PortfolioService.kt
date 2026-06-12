package com.finanzplaner.portfolio

import com.fasterxml.jackson.databind.ObjectMapper
import com.fasterxml.jackson.module.kotlin.readValue
import com.finanzplaner.simulation.SimulationCalculator
import org.springframework.stereotype.Service
import java.nio.file.Files
import java.nio.file.Path
import kotlin.math.max
import kotlin.math.pow

/**
 * Haelt das Depot des Nutzers (persistiert als JSON unter `data/portfolio.json`)
 * und simuliert Wachstum + Ausschuettungs-Kalender.
 */
@Service
class PortfolioService(private val mapper: ObjectMapper) {

    private val file: Path = Path.of("data", "portfolio.json")
    private val lock = Any()

    fun load(): Portfolio = synchronized(lock) {
        if (!Files.exists(file)) return Portfolio()
        runCatching { mapper.readValue<Portfolio>(Files.readString(file)) }.getOrDefault(Portfolio())
    }

    fun save(portfolio: Portfolio): Portfolio = synchronized(lock) {
        Files.createDirectories(file.parent)
        Files.writeString(file, mapper.writerWithDefaultPrettyPrinter().writeValueAsString(portfolio))
        portfolio
    }

    fun simulate(portfolio: Portfolio, years: Int): PortfolioSimResult {
        val clampedYears = years.coerceIn(1, 50)
        val months = clampedYears * 12
        val stepMonths = SimulationCalculator.stepMonthsFor(clampedYears)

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
