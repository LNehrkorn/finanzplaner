package com.finanzplaner.controller

import com.finanzplaner.dto.PortfolioSimRequest
import com.finanzplaner.dto.PortfolioSimResult
import com.finanzplaner.service.PortfolioService
import jakarta.validation.Valid
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

/**
 * Depot-Simulation. Das Depot selbst wird im Browser (localStorage) gehalten und
 * zur Berechnung mitgeschickt — der Server speichert keinen Depot-Zustand.
 */
@RestController
@RequestMapping("/api/portfolio")
class PortfolioController(private val simulation: PortfolioService) {

    @PostMapping("/simulate")
    fun simulate(@Valid @RequestBody req: PortfolioSimRequest): PortfolioSimResult =
        simulation.simulate(req.toPortfolio(), req.years)
}
