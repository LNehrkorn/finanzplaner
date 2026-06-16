package com.finanzplaner.service

import com.finanzplaner.dto.NetBreakdown
import com.finanzplaner.dto.NetDetailRequest
import com.finanzplaner.model.Job
import com.finanzplaner.repository.CareerRepository
import org.springframework.stereotype.Service
import kotlin.math.max
import kotlin.math.roundToInt

/**
 * Brutto→Netto-Lookup (Steuerklasse I, 2025, ohne Kirchensteuer) und
 * Anreicherung des Job-Katalogs um das Netto je Gehaltsstufe.
 * Portiert aus `legacy/js/data/salary-data.js`.
 */
@Service
class CareerService(private val repo: CareerRepository) {

    companion object {
        // Beitragsbemessungsgrenzen 2025 (West, monatlich)
        private const val BBG_RV = 8050.0       // Renten- & Arbeitslosenversicherung
        private const val BBG_KV = 5512.5       // Kranken- & Pflegeversicherung
        private const val RV_AV_RATE = 0.093 + 0.013          // Arbeitnehmer-Anteil RV + AV
        private const val KV_PV_RATE = 0.0855 + 0.018          // KV (7,3 % + halber Ø-Zusatz) + PV

        // Einzelne AN-Beitragssaetze (fuer die Aufschluesselung des Detail-Rechners)
        private const val RV_RATE = 0.093
        private const val AV_RATE = 0.013
        private const val KV_BASE_RATE = 0.073                 // KV-Grundbeitrag (AN)
        private const val PV_RATE = 0.018                      // PV (AN, allgemein West)
        private const val PV_CHILDLESS_SURCHARGE = 0.006       // PV-Zuschlag fuer Kinderlose (AN)
    }

    private val grossNetTable = listOf(
        1000 to 862, 1500 to 1209, 2000 to 1558, 2500 to 1873,
        3000 to 2126, 3500 to 2368, 4000 to 2599, 4500 to 2821,
        5000 to 3033, 5500 to 3237, 6000 to 3435, 7000 to 3813,
        8000 to 4173, 10000 to 4844, 12000 to 5480, 15000 to 6500,
    )

    /** Job-Katalog inkl. berechnetem Netto je Stufe (Steuerklasse I). */
    fun jobs(): List<Job> = repo.findAll().map { job ->
        job.copy(levels = job.levels.map { it.copy(netMonthly = grossToNet(it.grossMonthly.toDouble())) })
    }

    /** Arbeitnehmer-Anteil der Sozialabgaben (steuerklassen-unabhaengig, nur einkommensabhaengig). */
    private fun socialEmployee(grossMonthly: Double): Double =
        minOf(grossMonthly, BBG_RV) * RV_AV_RATE + minOf(grossMonthly, BBG_KV) * KV_PV_RATE

    /** Netto laut Lookup-Tabelle (Steuerklasse I, 2025, ohne Kirchensteuer). */
    private fun netClass1(gross: Double): Double {
        val t = grossNetTable
        if (gross <= t[0].first) return gross * 0.85
        for (i in 1 until t.size) {
            if (gross <= t[i].first) {
                val r = (gross - t[i - 1].first) / (t[i].first - t[i - 1].first)
                return t[i - 1].second + r * (t[i].second - t[i - 1].second)
            }
        }
        return gross * 0.53
    }

    /**
     * Lohnsteuer-Faktor je Steuerklasse (Naeherung, relativ zur Steuerklasse I):
     * - I / IV: Referenz (IV ~ I bei vergleichbar verdienenden Ehepartnern)
     * - II:     Entlastungsbetrag fuer Alleinerziehende — etwas weniger Lohnsteuer
     * - III:    verdoppelter Grundfreibetrag — deutlich weniger (~50 %)
     * - V / VI:  kein/kaum Grundfreibetrag — deutlich hoehere Lohnsteuer
     */
    private fun lohnsteuerFactor(steuerklasse: String): Double = when (steuerklasse) {
        "II" -> 0.88
        "III" -> 0.5
        "V" -> 1.85
        "VI" -> 2.0
        else -> 1.0   // "I", "IV"
    }

    /**
     * Vollstaendige Brutto→Netto-Aufschluesselung fuer den ausfuehrlichen Rechner.
     * Die Lohnsteuer wird wie in [grossToNetD] aus der Steuerklasse-I-Tabelle (mit den
     * kalibrierten Standard-Sozialabgaben) herausgeloest, damit sie stabil bleibt; die
     * angezeigten Sozialbeitraege spiegeln dagegen die individuellen Eingaben
     * (KV-Zusatzbeitrag, Kinderlosen-Zuschlag) wider.
     */
    fun grossToNetDetail(req: NetDetailRequest): NetBreakdown {
        val gross = max(0.0, req.grossMonthly)
        if (gross == 0.0) {
            return NetBreakdown(0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, max(0.0, req.taxFreeAllowance), max(0.0, req.taxFreeAllowance))
        }
        val capRv = minOf(gross, BBG_RV)
        val capKv = minOf(gross, BBG_KV)
        val rv = capRv * RV_RATE
        val av = capRv * AV_RATE
        val kv = capKv * (KV_BASE_RATE + max(0.0, req.kvZusatzbeitrag) / 100.0 / 2.0)  // AN traegt halben Zusatzbeitrag
        val pv = capKv * (PV_RATE + if (req.childless) PV_CHILDLESS_SURCHARGE else 0.0)
        val socialTotal = rv + av + kv + pv

        // Lohnsteuer (inkl. Soli) aus der kalibrierten Tabelle, je Steuerklasse skaliert
        val socialBase = socialEmployee(gross)
        val taxClass1 = max(0.0, gross - netClass1(gross) - socialBase)
        val lohnsteuer = taxClass1 * lohnsteuerFactor(req.steuerklasse)
        val churchTax = if (req.church) lohnsteuer * max(0.0, req.churchTaxRate) else 0.0
        val taxTotal = lohnsteuer + churchTax

        val allowance = max(0.0, req.taxFreeAllowance)
        val net = gross - socialTotal - taxTotal + allowance
        return NetBreakdown(gross, rv, av, kv, pv, socialTotal, lohnsteuer, churchTax, taxTotal, allowance, net)
    }

    /**
     * Brutto→Netto mit waehlbarer Steuerklasse und optionaler Kirchensteuer.
     *
     * Modell: Aus der Steuerklasse-I-Tabelle wird per geschaetzten Sozialabgaben der
     * Lohnsteuer-Anteil herausgeloest, je Steuerklasse skaliert und die Kirchensteuer
     * ([churchTaxRate] als Anteil der Lohnsteuer, z. B. 0.08 / 0.09) zusaetzlich abgezogen.
     * Steuerklasse "I" ohne Kirchensteuer reproduziert exakt die bisherige Tabelle.
     */
    fun grossToNet(grossMonthly: Double, steuerklasse: String = "I", churchTaxRate: Double = 0.0): Int =
        grossToNetD(grossMonthly, steuerklasse, churchTaxRate).roundToInt()

    /**
     * Ungerundetes Netto — fuer Marginaldifferenzen (z. B. Abgabenlast auf einen geldwerten
     * Vorteil), wo das Runden auf ganze Euro die Differenz zweier nah beieinander liegender
     * Bruttowerte verfaelschen wuerde.
     */
    fun grossToNetD(grossMonthly: Double, steuerklasse: String = "I", churchTaxRate: Double = 0.0): Double {
        val gross = max(0.0, grossMonthly)
        if (gross == 0.0) return 0.0
        val social = socialEmployee(gross)
        val taxClass1 = max(0.0, netClass1(gross).let { gross - it - social })  // Lohnsteuer(+Soli) StKl I
        val tax = taxClass1 * lohnsteuerFactor(steuerklasse)
        val church = tax * max(0.0, churchTaxRate)
        return gross - social - tax - church
    }
}
