package com.finanzplaner.model

/** Vordefinierter Portfolio-Plan mit konkreten, in DE verfuegbaren ETFs. */
data class EtfPlan(
    val id: String,
    val name: String,
    val tagline: String,
    val description: String,
    val riskLevel: Int,          // 1 (defensiv) … 5 (offensiv)
    val horizonYears: Int,       // empfohlener Mindest-Anlagehorizont
    val positions: List<PlanPosition>,
)
