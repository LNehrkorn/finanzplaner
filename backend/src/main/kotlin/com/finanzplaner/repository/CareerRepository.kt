package com.finanzplaner.repository

import com.finanzplaner.model.Job
import com.finanzplaner.model.JobLevel

/**
 * Kuratierte Saat des Berufs-Katalogs (Median-Gehaltsdaten). In DB geseedet,
 * gelesen ueber [CareerRepository]. Brutto→Netto-Logik liegt im CareerService.
 */
object CareerSeed {

    val all: List<Job> = listOf(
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
