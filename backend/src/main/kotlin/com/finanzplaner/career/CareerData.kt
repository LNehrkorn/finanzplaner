package com.finanzplaner.career

import kotlin.math.max
import kotlin.math.roundToInt

data class JobLevel(val id: String, val label: String, val yearStart: Int, val annualGross: Int) {
    val grossMonthly: Int get() = annualGross / 12
    val netMonthly: Int get() = CareerData.grossToNet(grossMonthly.toDouble())
}

data class Job(
    val key: String,
    val name: String,
    val shortName: String,
    val source: String,
    val levels: List<JobLevel>,
)

/**
 * Portierung von `legacy/js/data/salary-data.js`:
 * Brutto→Netto-Lookup (Steuerklasse I, 2025, ohne Kirchensteuer) + Berufsdaten.
 */
object CareerData {

    private val GROSS_NET_TABLE = listOf(
        1000 to 862, 1500 to 1209, 2000 to 1558, 2500 to 1873,
        3000 to 2126, 3500 to 2368, 4000 to 2599, 4500 to 2821,
        5000 to 3033, 5500 to 3237, 6000 to 3435, 7000 to 3813,
        8000 to 4173, 10000 to 4844, 12000 to 5480, 15000 to 6500,
    )

    fun grossToNet(grossMonthly: Double): Int {
        val gross = max(0.0, grossMonthly)
        if (gross == 0.0) return 0
        val t = GROSS_NET_TABLE
        if (gross <= t[0].first) return (gross * 0.85).roundToInt()
        for (i in 1 until t.size) {
            if (gross <= t[i].first) {
                val r = (gross - t[i - 1].first) / (t[i].first - t[i - 1].first)
                return (t[i - 1].second + r * (t[i].second - t[i - 1].second)).roundToInt()
            }
        }
        return (gross * 0.53).roundToInt()
    }

    val JOBS: List<Job> = listOf(
        Job(
            key = "fiae",
            name = "Fachinformatiker Anwendungsentwicklung",
            shortName = "Fachinformatiker AE",
            source = "Gehalt.de / StepStone 2024–2025 · Median · Deutschland · Steuerkl. I",
            levels = listOf(
                JobLevel("einsteiger", "Berufseinsteiger", 0, 31000),
                JobLevel("junior", "Junior Entwickler", 2, 39000),
                JobLevel("mid", "Mid-Level Entwickler", 5, 48000),
                JobLevel("senior", "Senior Entwickler", 8, 59000),
                JobLevel("lead", "Lead / Teamleiter", 13, 71000),
            ),
        ),
    )
}
