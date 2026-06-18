package com.finanzplaner.dto

data class CalendarMonth(
    val month: Int,                  // 1-12
    val total: Double,
    val payouts: List<CalendarPayout>,
)
