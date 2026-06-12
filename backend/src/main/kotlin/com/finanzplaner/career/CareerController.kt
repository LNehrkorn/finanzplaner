package com.finanzplaner.career

import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

data class NetRequest(val grossMonthly: Double)
data class NetResponse(val netMonthly: Int)

@RestController
@RequestMapping("/api/career")
class CareerController {

    @GetMapping("/jobs")
    fun jobs(): List<Job> = CareerData.JOBS

    @PostMapping("/net")
    fun net(@RequestBody req: NetRequest): NetResponse =
        NetResponse(CareerData.grossToNet(req.grossMonthly))
}
