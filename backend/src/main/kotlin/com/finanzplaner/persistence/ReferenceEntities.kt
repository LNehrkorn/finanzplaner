package com.finanzplaner.persistence

import jakarta.persistence.CascadeType
import jakarta.persistence.CollectionTable
import jakarta.persistence.Column
import jakarta.persistence.ElementCollection
import jakarta.persistence.Entity
import jakarta.persistence.FetchType
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.JoinColumn
import jakarta.persistence.OneToMany
import jakarta.persistence.Table

/**
 * Relationale Stammdaten (ETF-Katalog, Plaene, Regionen, Berufe). Ersetzen in
 * Phase 3 die hartkodierten Kotlin-Listen; gespeist per Flyway-/Seeder-Lauf.
 * Spaltennamen folgen der snake_case-Naming-Strategie von Spring Boot.
 */
@Entity
@Table(name = "etf_catalog")
class EtfCatalogEntity(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
    @Column(unique = true)
    var ticker: String = "",
    var isin: String = "",
    var name: String = "",
    var accumulating: Boolean = true,
    var ter: Double = 0.0,
    var dividendYield: Double = 0.0,
    var expReturn: Double = 0.0,
    var holdingsCount: Int = 0,
    @Column(length = 1024)
    var description: String = "",
    @OneToMany(cascade = [CascadeType.ALL], orphanRemoval = true, fetch = FetchType.EAGER)
    @JoinColumn(name = "etf_id")
    var regionWeights: MutableList<EtfRegionWeight> = mutableListOf(),
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "etf_payout_month", joinColumns = [JoinColumn(name = "etf_id")])
    @Column(name = "payout_month")
    var payoutMonths: MutableSet<Int> = mutableSetOf(),
)

@Entity
@Table(name = "etf_region_weight")
class EtfRegionWeight(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
    var regionCode: String = "",
    var weightPct: Double = 0.0,
)

@Entity
@Table(name = "etf_plan")
class EtfPlanEntity(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
    @Column(unique = true)
    var planKey: String = "",
    var name: String = "",
    var tagline: String = "",
    @Column(length = 2048)
    var description: String = "",
    var riskLevel: Int = 0,
    var horizonYears: Int = 0,
    @OneToMany(cascade = [CascadeType.ALL], orphanRemoval = true, fetch = FetchType.EAGER)
    @JoinColumn(name = "plan_id")
    var positions: MutableList<EtfPlanPosition> = mutableListOf(),
)

@Entity
@Table(name = "etf_plan_position")
class EtfPlanPosition(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
    var ticker: String = "",
    var weight: Int = 0,
)

@Entity
@Table(name = "region")
class RegionEntity(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
    @Column(unique = true)
    var regionKey: String = "",
    var code: String = "",
    var label: String = "",
    var groupLabel: String = "",
    var sortOrder: Int = 0,
    @OneToMany(cascade = [CascadeType.ALL], orphanRemoval = true, fetch = FetchType.EAGER)
    @JoinColumn(name = "region_id")
    var weights: MutableList<RegionWeight> = mutableListOf(),
)

@Entity
@Table(name = "region_weight")
class RegionWeight(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
    var targetCode: String = "",
    var weight: Double = 0.0,
)

@Entity
@Table(name = "display_region")
class DisplayRegionEntity(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
    @Column(unique = true)
    var regionKey: String = "",
    var code: String = "",
    var label: String = "",
    var color: String = "",
    var iso: String? = null,
    var grp: String? = null,
    var geo: String? = null,
    var sortOrder: Int = 0,
)

@Entity
@Table(name = "job")
class JobEntity(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
    @Column(unique = true)
    var jobKey: String = "",
    var name: String = "",
    var shortName: String = "",
    @Column(length = 512)
    var source: String = "",
    @OneToMany(cascade = [CascadeType.ALL], orphanRemoval = true, fetch = FetchType.EAGER)
    @JoinColumn(name = "job_id")
    var levels: MutableList<JobLevelEntity> = mutableListOf(),
)

@Entity
@Table(name = "job_level")
class JobLevelEntity(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
    var levelKey: String = "",
    var label: String = "",
    var yearStart: Int = 0,
    var annualGross: Int = 0,
    var sortOrder: Int = 0,
)
