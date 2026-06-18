package com.finanzplaner.model

data class Job(
    val key: String,
    val name: String,
    val shortName: String,
    val source: String,
    val levels: List<JobLevel>,
)
