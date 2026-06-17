package com.finanzplaner.persistence

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

/**
 * Spring-Data-Repositories der Stammdaten-Schicht (reiner Datenzugriff). Die
 * Entity↔Modell-Abbildung liegt in den fachlichen Repository-Klassen.
 */
@Repository
interface EtfCatalogJpaRepository : JpaRepository<EtfCatalogEntity, Long> {
    fun findByTicker(ticker: String): EtfCatalogEntity?
}

@Repository
interface EtfPlanJpaRepository : JpaRepository<EtfPlanEntity, Long>

@Repository
interface RegionJpaRepository : JpaRepository<RegionEntity, Long>

@Repository
interface DisplayRegionJpaRepository : JpaRepository<DisplayRegionEntity, Long>

@Repository
interface JobJpaRepository : JpaRepository<JobEntity, Long>
