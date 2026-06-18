package com.finanzplaner.dto

data class SimulationResult(
    val rows: List<SimulationRow>,
    /** Schrittweite der Chart-Punkte in Monaten (1, 3 oder 12). */
    val stepMonths: Int,
    val tgCapMonth: Int? = null,
    val divGoalMonth: Int? = null,
    val targetWealthMonth: Int? = null,
    val goalProgress: List<GoalProgress> = emptyList(),
    /** Perzentil-Band (10./50./90.) je Chart-Monat — nur gefuellt bei montecarlo = true. */
    val bands: List<SimBandPoint> = emptyList(),
)
