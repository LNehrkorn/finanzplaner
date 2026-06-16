package com.finanzplaner.model

/**
 * Eine Gehaltsstufe eines Berufs. [grossMonthly] ist abgeleitet; [netMonthly]
 * wird vom CareerService befuellt (Steuerklasse I), damit das Domaenenmodell
 * frei von Steuerlogik bleibt.
 */
data class JobLevel(
    val id: String,
    val label: String,
    val yearStart: Int,
    val annualGross: Int,
    val netMonthly: Int = 0,
) {
    val grossMonthly: Int get() = annualGross / 12
}

data class Job(
    val key: String,
    val name: String,
    val shortName: String,
    val source: String,
    val levels: List<JobLevel>,
)
