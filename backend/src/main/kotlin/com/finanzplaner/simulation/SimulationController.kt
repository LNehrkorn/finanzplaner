package com.finanzplaner.simulation

import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/simulation")
class SimulationController {

    @GetMapping("/defaults")
    fun defaults(): SimulationInput = SimulationInput()

    @PostMapping("/calc")
    fun calc(@RequestBody input: SimulationInput): SimulationResult =
        SimulationCalculator.calc(input)
}
