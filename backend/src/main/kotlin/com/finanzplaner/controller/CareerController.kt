package com.finanzplaner.controller

import com.finanzplaner.dto.NetBreakdown
import com.finanzplaner.dto.NetDetailRequest
import com.finanzplaner.dto.NetRequest
import com.finanzplaner.dto.NetResponse
import com.finanzplaner.model.Job
import com.finanzplaner.service.CareerService
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/career")
class CareerController(private val service: CareerService) {

    @GetMapping("/jobs")
    fun jobs(): List<Job> = service.jobs()

    @PostMapping("/net")
    fun net(@RequestBody req: NetRequest): NetResponse =
        NetResponse(service.grossToNet(req.grossMonthly, req.steuerklasse, req.churchTaxRate))

    @PostMapping("/net-detail")
    fun netDetail(@RequestBody req: NetDetailRequest): NetBreakdown = service.grossToNetDetail(req)
}
