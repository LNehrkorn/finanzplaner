package com.finanzplaner.dto

import com.finanzplaner.model.Portfolio
import jakarta.validation.Valid
import jakarta.validation.constraints.Max
import jakarta.validation.constraints.Min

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
