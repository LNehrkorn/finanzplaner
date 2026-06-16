package com.finanzplaner.repository

import com.fasterxml.jackson.databind.ObjectMapper
import com.fasterxml.jackson.module.kotlin.readValue
import com.finanzplaner.model.Portfolio
import org.springframework.stereotype.Repository
import java.nio.file.Files
import java.nio.file.Path

/**
 * Persistiert das Depot des Nutzers als JSON unter `data/portfolio.json`.
 * Einziger Persistenz-Belang der App (kein RDBMS).
 */
@Repository
class PortfolioRepository(private val mapper: ObjectMapper) {

    private val file: Path = Path.of("data", "portfolio.json")
    private val lock = Any()

    fun load(): Portfolio = synchronized(lock) {
        if (!Files.exists(file)) return Portfolio()
        runCatching { mapper.readValue<Portfolio>(Files.readString(file)) }.getOrDefault(Portfolio())
    }

    fun save(portfolio: Portfolio): Portfolio = synchronized(lock) {
        Files.createDirectories(file.parent)
        Files.writeString(file, mapper.writerWithDefaultPrettyPrinter().writeValueAsString(portfolio))
        portfolio
    }
}
