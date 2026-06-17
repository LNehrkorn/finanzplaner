package com.finanzplaner.repository

import com.finanzplaner.persistence.DisplayRegionJpaRepository
import com.finanzplaner.persistence.EtfCatalogJpaRepository
import com.finanzplaner.persistence.EtfPlanJpaRepository
import com.finanzplaner.persistence.JobJpaRepository
import com.finanzplaner.persistence.RegionJpaRepository
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.DefaultApplicationArguments
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest
import org.springframework.context.annotation.Import
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/**
 * Beweist den DB-Pfad der Stammdaten (Phase 3b): der Seeder fuellt H2, die
 * DB-gestuetzten Repos lesen identisch zur Saat zurueck, inkl. verschachtelter
 * Daten, und der Seed ist idempotent.
 */
@DataJpaTest
@Import(ReferenceDataSeeder::class)
class ReferenceDataSeederTest {

    @Autowired lateinit var seeder: ReferenceDataSeeder
    @Autowired lateinit var etfJpa: EtfCatalogJpaRepository
    @Autowired lateinit var planJpa: EtfPlanJpaRepository
    @Autowired lateinit var regionJpa: RegionJpaRepository
    @Autowired lateinit var displayJpa: DisplayRegionJpaRepository
    @Autowired lateinit var jobJpa: JobJpaRepository

    @Test
    fun `seedet alle Stammdaten und liest sie DB-gestuetzt zurueck`() {
        seeder.run(DefaultApplicationArguments())

        assertEquals(EtfSeed.all.size, etfJpa.count().toInt())
        assertEquals(EtfPlanSeed.all.size, planJpa.count().toInt())
        assertEquals(CareerSeed.all.size, jobJpa.count().toInt())
        assertTrue(regionJpa.count() > 0)

        // DB-gestuetzte Repos liefern dieselben Daten wie die Saat
        val dbEtf = EtfRepository(etfJpa)
        assertEquals(EtfSeed.all.map { it.ticker }.toSet(), dbEtf.findAll().map { it.ticker }.toSet())

        // verschachtelte Daten (Ausschuettungsmonate, Regionsgewichte) round-trippen
        val vwrl = dbEtf.byTicker("VWRL")
        assertEquals(listOf(3, 6, 9, 12), vwrl.payoutMonths)
        assertEquals(61.8, vwrl.exp["usa"])

        // Gruppen-Rekonstruktion + Reihenfolge
        val dbRegions = RegionRepository(regionJpa, displayJpa)
        assertEquals(RegionSeed.groups.map { it.label }, dbRegions.groups().map { it.label })

        // idempotent
        seeder.run(DefaultApplicationArguments())
        assertEquals(EtfSeed.all.size, etfJpa.count().toInt())
    }
}
