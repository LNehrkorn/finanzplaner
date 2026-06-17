package com.finanzplaner.repository

import com.finanzplaner.model.DisplayRegion
import com.finanzplaner.model.Etf
import com.finanzplaner.model.EtfPlan
import com.finanzplaner.model.Job
import com.finanzplaner.model.JobLevel
import com.finanzplaner.model.PlanPosition
import com.finanzplaner.model.Region
import com.finanzplaner.model.RegionGroup
import com.finanzplaner.persistence.DisplayRegionEntity
import com.finanzplaner.persistence.DisplayRegionJpaRepository
import com.finanzplaner.persistence.EtfCatalogEntity
import com.finanzplaner.persistence.EtfCatalogJpaRepository
import com.finanzplaner.persistence.EtfPlanEntity
import com.finanzplaner.persistence.EtfPlanJpaRepository
import com.finanzplaner.persistence.EtfPlanPosition
import com.finanzplaner.persistence.EtfRegionWeight
import com.finanzplaner.persistence.JobEntity
import com.finanzplaner.persistence.JobJpaRepository
import com.finanzplaner.persistence.JobLevelEntity
import com.finanzplaner.persistence.RegionEntity
import com.finanzplaner.persistence.RegionJpaRepository
import com.finanzplaner.persistence.RegionWeight
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.ApplicationArguments
import org.springframework.boot.ApplicationRunner
import org.springframework.stereotype.Component
import org.springframework.stereotype.Repository

/**
 * Stammdaten kommen aus der DB (nicht hartkodiert). Diese Fach-Repos behalten die
 * bisherige API (findAll/byTicker/groups/...) und lesen im App-Betrieb aus den
 * JPA-Repos (Spring waehlt den @Autowired-Konstruktor). Der No-arg-Konstruktor
 * liest direkt aus dem Saat-Objekt — fuer schnelle Unit-Tests ohne DB.
 * ponytail: pro Aufruf gemappt; bei 58 Zeilen unkritisch, sonst cachen.
 */
@Repository
class EtfRepository private constructor(private val source: () -> List<Etf>) {
    @Autowired constructor(jpa: EtfCatalogJpaRepository) : this({ jpa.findAll().map { it.toModel() } })
    constructor() : this({ EtfSeed.all })

    fun findAll(): List<Etf> = source()
    fun byTicker(ticker: String): Etf =
        byTickerOrNull(ticker) ?: error("Unbekannter Ticker $ticker")
    fun byTickerOrNull(ticker: String): Etf? = source().firstOrNull { it.ticker == ticker }
}

@Repository
class EtfPlanRepository private constructor(private val source: () -> List<EtfPlan>) {
    @Autowired constructor(jpa: EtfPlanJpaRepository) : this({ jpa.findAll().map { it.toModel() } })
    constructor() : this({ EtfPlanSeed.all })

    fun findAll(): List<EtfPlan> = source()
}

@Repository
class CareerRepository private constructor(private val source: () -> List<Job>) {
    @Autowired constructor(jpa: JobJpaRepository) : this({ jpa.findAll().map { it.toModel() } })
    constructor() : this({ CareerSeed.all })

    fun findAll(): List<Job> = source()
}

@Repository
class RegionRepository private constructor(
    private val groupsSource: () -> List<RegionGroup>,
    private val displaySource: () -> List<DisplayRegion>,
) {
    @Autowired constructor(regions: RegionJpaRepository, displays: DisplayRegionJpaRepository) : this(
        { buildGroups(regions.findAll()) },
        { displays.findAll().sortedBy { it.sortOrder }.map { it.toModel() } },
    )
    constructor() : this({ RegionSeed.groups }, { RegionSeed.display })

    fun groups(): List<RegionGroup> = groupsSource()
    fun displayRegions(): List<DisplayRegion> = displaySource()
    fun byKey(key: String): Region? = groupsSource().flatMap { it.regions }.firstOrNull { it.key == key }
}

/** Baut die gruppierte Regionen-Struktur aus flachen Entitaeten (Reihenfolge via sortOrder). */
private fun buildGroups(entities: List<RegionEntity>): List<RegionGroup> {
    val groups = mutableListOf<RegionGroup>()
    for (e in entities.sortedBy { it.sortOrder }) {
        if (groups.isEmpty() || groups.last().label != e.groupLabel) {
            groups.add(RegionGroup(e.groupLabel, mutableListOf()))
        }
        (groups.last().regions as MutableList).add(e.toModel())
    }
    return groups
}

/** Seedet die DB beim Start aus den kuratierten Saat-Objekten, falls leer (idempotent). */
@Component
class ReferenceDataSeeder(
    private val etfs: EtfCatalogJpaRepository,
    private val plans: EtfPlanJpaRepository,
    private val regions: RegionJpaRepository,
    private val displays: DisplayRegionJpaRepository,
    private val jobs: JobJpaRepository,
) : ApplicationRunner {

    override fun run(args: ApplicationArguments) {
        if (etfs.count() == 0L) etfs.saveAll(EtfSeed.all.map { it.toEntity() })
        if (plans.count() == 0L) plans.saveAll(EtfPlanSeed.all.map { it.toEntity() })
        if (jobs.count() == 0L) jobs.saveAll(CareerSeed.all.map { it.toEntity() })
        if (regions.count() == 0L) regions.saveAll(regionEntities())
        if (displays.count() == 0L) displays.saveAll(displayEntities())
    }

    private fun regionEntities(): List<RegionEntity> {
        var order = 0
        return RegionSeed.groups.flatMap { group ->
            group.regions.map { r ->
                RegionEntity(
                    regionKey = r.key, code = r.code, label = r.label,
                    groupLabel = group.label, sortOrder = order++,
                    weights = r.mapTo.map { (code, w) -> RegionWeight(targetCode = code, weight = w) }.toMutableList(),
                )
            }
        }
    }

    private fun displayEntities(): List<DisplayRegionEntity> =
        RegionSeed.display.mapIndexed { i, d ->
            DisplayRegionEntity(
                regionKey = d.key, code = d.code, label = d.label, color = d.color,
                iso = d.iso, grp = d.group, geo = d.geo, sortOrder = i,
            )
        }
}

// ── Entity ↔ Domaenenmodell ────────────────────────────────────────────────
private fun EtfCatalogEntity.toModel() = Etf(
    ticker = ticker, isin = isin, name = name, acc = accumulating, ter = ter, divY = dividendYield,
    expReturn = expReturn, holdings = holdingsCount, desc = description,
    payoutMonths = payoutMonths.sorted(),
    exp = regionWeights.associate { it.regionCode to it.weightPct },
)

private fun Etf.toEntity() = EtfCatalogEntity(
    ticker = ticker, isin = isin, name = name, accumulating = acc, ter = ter, dividendYield = divY,
    expReturn = expReturn, holdingsCount = holdings, description = desc,
    regionWeights = exp.map { (code, w) -> EtfRegionWeight(regionCode = code, weightPct = w) }.toMutableList(),
    payoutMonths = payoutMonths.toMutableSet(),
)

private fun EtfPlanEntity.toModel() = EtfPlan(
    id = planKey, name = name, tagline = tagline, description = description,
    riskLevel = riskLevel, horizonYears = horizonYears,
    positions = positions.map { PlanPosition(it.ticker, it.weight) },
)

private fun EtfPlan.toEntity() = EtfPlanEntity(
    planKey = id, name = name, tagline = tagline, description = description,
    riskLevel = riskLevel, horizonYears = horizonYears,
    positions = positions.map { EtfPlanPosition(ticker = it.ticker, weight = it.weight) }.toMutableList(),
)

private fun JobEntity.toModel() = Job(
    key = jobKey, name = name, shortName = shortName, source = source,
    levels = levels.sortedBy { it.sortOrder }.map { JobLevel(it.levelKey, it.label, it.yearStart, it.annualGross) },
)

private fun Job.toEntity() = JobEntity(
    jobKey = key, name = name, shortName = shortName, source = source,
    levels = levels.mapIndexed { i, l ->
        JobLevelEntity(levelKey = l.id, label = l.label, yearStart = l.yearStart, annualGross = l.annualGross, sortOrder = i)
    }.toMutableList(),
)

private fun RegionEntity.toModel() = Region(
    key = regionKey, code = code, label = label,
    mapTo = weights.associate { it.targetCode to it.weight },
)

private fun DisplayRegionEntity.toModel() = DisplayRegion(
    key = regionKey, code = code, label = label, color = color, iso = iso, group = grp, geo = geo,
)
