package com.finanzplaner.controller

import com.finanzplaner.dto.SimulationInput
import com.finanzplaner.dto.SimulationResult
import com.finanzplaner.service.SimulationService
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/simulation")
class SimulationController(private val service: SimulationService) {

    @GetMapping("/defaults")
    fun defaults(): SimulationInput = SimulationInput()

    @PostMapping("/calc")
    fun calc(@RequestBody input: SimulationInput): SimulationResult {
        val base = service.calc(input)
        return if (input.montecarlo)
            base.copy(bands = service.computeBands(input, base.rows.map { it.month }))
        else base
    }
}
