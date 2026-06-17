package com.finanzplaner.dto

import com.finanzplaner.model.Holding
import com.finanzplaner.model.Portfolio
import jakarta.validation.Valid
import jakarta.validation.constraints.Max
import jakarta.validation.constraints.Min
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.PositiveOrZero

/**
 * Depot-Simulation: das Depot lebt im Browser (localStorage) und wird zur
 * Berechnung mitgeschickt — der Server haelt keinen Depot-Zustand. Validiert.
 */
data class PortfolioSimRequest(
    @field:Min(1) @field:Max(50) val years: Int = 10,
    val holdings: List<@Valid HoldingWriteDto> = emptyList(),
) {
    fun toPortfolio() = Portfolio(holdings = holdings.map { it.toModel() })
}

data class HoldingWriteDto(
    @field:NotBlank val id: String = "",
    @field:NotBlank val name: String = "",
    val ticker: String = "",
    val isin: String = "",
    @field:PositiveOrZero val value: Double = 0.0,
    @field:PositiveOrZero val monthlyContribution: Double = 0.0,
    val expReturn: Double = 7.0,
    @field:PositiveOrZero val divYield: Double = 0.0,
    val acc: Boolean = true,
    val payoutMonths: List<@Min(1) @Max(12) Int> = emptyList(),
) {
    fun toModel() = Holding(
        id = id, name = name, ticker = ticker, isin = isin, value = value,
        monthlyContribution = monthlyContribution, expReturn = expReturn, divYield = divYield,
        acc = acc, payoutMonths = payoutMonths,
    )
}

data class PortfolioRow(
    val month: Int,
    val yr: Double,
    val total: Double,
    val invested: Double,
    val dividends: Double,           // kumulierte Ausschuettungen
    val values: Map<String, Double>, // Wert je Holding-Id
)

data class CalendarPayout(val holdingId: String, val name: String, val amount: Double)

data class CalendarMonth(
    val month: Int,                  // 1-12
    val total: Double,
    val payouts: List<CalendarPayout>,
)

data class PortfolioSimResult(
    val rows: List<PortfolioRow>,
    val stepMonths: Int,
    val calendar: List<CalendarMonth>,       // naechste 12 Monate, Basis: aktuelle Werte
    val annualDividends: Double,             // Summe Kalender
    val endAnnualDividends: Double,          // erwartete Ausschuettung p.a. am Horizont-Ende
)
