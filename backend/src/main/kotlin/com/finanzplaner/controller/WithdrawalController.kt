package com.finanzplaner.controller

import com.finanzplaner.dto.WithdrawalInput
import com.finanzplaner.dto.WithdrawalResult
import com.finanzplaner.service.WithdrawalService
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/withdrawal")
class WithdrawalController(private val service: WithdrawalService) {

    @GetMapping("/defaults")
    fun defaults(): WithdrawalInput = WithdrawalInput()

    @PostMapping("/calc")
    fun calc(@RequestBody input: WithdrawalInput): WithdrawalResult = service.calc(input)
}
