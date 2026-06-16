package com.finanzplaner.controller

import com.finanzplaner.dto.PortfolioSimRequest
import com.finanzplaner.dto.PortfolioSimResult
import com.finanzplaner.model.Portfolio
import com.finanzplaner.service.PortfolioService
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/portfolio")
class PortfolioController(private val service: PortfolioService) {

    @GetMapping
    fun get(): Portfolio = service.load()

    @PutMapping
    fun put(@RequestBody portfolio: Portfolio): Portfolio = service.save(portfolio)

    @PostMapping("/simulate")
    fun simulate(@RequestBody req: PortfolioSimRequest): PortfolioSimResult =
        service.simulate(service.load(), req.years)
}
