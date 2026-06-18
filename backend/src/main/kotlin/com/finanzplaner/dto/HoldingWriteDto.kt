package com.finanzplaner.dto

import com.finanzplaner.model.Holding
import jakarta.validation.constraints.Max
import jakarta.validation.constraints.Min
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.PositiveOrZero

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
