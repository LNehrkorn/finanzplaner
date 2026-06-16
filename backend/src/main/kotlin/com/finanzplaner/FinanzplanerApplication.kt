package com.finanzplaner

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class FinanzplanerApplication

fun main(args: Array<String>) {
    runApplication<FinanzplanerApplication>(*args)
}
