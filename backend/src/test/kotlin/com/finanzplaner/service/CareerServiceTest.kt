package com.finanzplaner.service

import com.finanzplaner.repository.CareerRepository
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class CareerServiceTest {

    private val service = CareerService(CareerRepository())

    @Test
    fun `Steuerklasse I ohne Kirchensteuer reproduziert die Tabelle`() {
        // Stuetzpunkt 4000 -> 2599, 3000 -> 2126 laut Lookup
        assertEquals(2599, service.grossToNet(4000.0, "I", 0.0))
        assertEquals(2126, service.grossToNet(3000.0))
    }

    @Test
    fun `Steuerklasse III liefert mehr Netto als I`() {
        val net1 = service.grossToNet(4000.0, "I")
        val net3 = service.grossToNet(4000.0, "III")
        assertTrue(net3 > net1, "StKl III muss mehr Netto ergeben ($net3 vs $net1)")
    }

    @Test
    fun `Steuerklasse IV entspricht naeherungsweise Steuerklasse I`() {
        assertEquals(service.grossToNet(4000.0, "I"), service.grossToNet(4000.0, "IV"))
    }

    @Test
    fun `Kirchensteuer senkt das Netto`() {
        val ohne = service.grossToNet(4000.0, "I", 0.0)
        val mit = service.grossToNet(4000.0, "I", 0.09)
        assertTrue(mit < ohne, "Kirchensteuer muss Netto senken ($mit vs $ohne)")
    }

    @Test
    fun `Brutto null ergibt Netto null`() {
        assertEquals(0, service.grossToNet(0.0, "III", 0.09))
    }

    @Test
    fun `Job-Katalog liefert Netto je Stufe`() {
        val levels = service.jobs().first().levels
        assertTrue(levels.isNotEmpty())
        assertTrue(levels.all { it.netMonthly > 0 }, "Jede Stufe muss ein berechnetes Netto haben")
    }
}
