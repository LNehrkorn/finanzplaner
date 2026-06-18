package com.finanzplaner.dto

data class GoalProgress(
    val id: Int,
    val reachedMonth: Int?,            // erster Monat, in dem das Ziel erreicht wurde; null = nicht erreicht
)
