package com.finanzplaner.service

import com.finanzplaner.dto.EtfAllocation
import com.finanzplaner.dto.EtfBounds
import com.finanzplaner.dto.Recommendation
import com.finanzplaner.dto.RecommendationRequest
import com.finanzplaner.dto.ResolvedPlan
import com.finanzplaner.model.DisplayRegion
import com.finanzplaner.model.Etf
import com.finanzplaner.model.EtfPlan
import com.finanzplaner.model.RegionGroup
import com.finanzplaner.repository.EtfPlanRepository
import com.finanzplaner.repository.EtfRepository
import com.finanzplaner.repository.RegionRepository
import org.springframework.stereotype.Service
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.roundToInt

/**
 * ETF-Katalog, Plan-Aufloesung und Empfehlungs-Engine.
 * Empfehlungslogik portiert aus `legacy/js/etf/engine.js`: greedy ETF-Auswahl +
 * Gewichts-Optimierung per Gradientenabstieg, erweitert um blendedReturn.
 */
@Service
class EtfService(
    private val etfRepo: EtfRepository,
    private val planRepo: EtfPlanRepository,
    private val regionRepo: RegionRepository,
) {

    fun catalog(): List<Etf> = etfRepo.findAll()

    fun regions(): List<RegionGroup> = regionRepo.groups()

    fun displayRegions(): List<DisplayRegion> = regionRepo.displayRegions()

    /** Im ETF-Universum abbildbare Grenzen — begrenzt die Simulator-Regler. */
    fun bounds(): EtfBounds {
        val all = etfRepo.findAll()
        return EtfBounds(
            minReturn = all.minOf { it.expReturn },
            maxReturn = all.maxOf { it.expReturn },
            maxDividend = all.maxOf { it.divY },
        )
    }

    fun plans(): List<ResolvedPlan> = planRepo.findAll().map { resolve(it) }

    fun resolve(plan: EtfPlan): ResolvedPlan {
        val results = plan.positions.map { EtfAllocation(etfRepo.byTicker(it.ticker), it.weight) }
        val regionSplit = HashMap<String, Double>()
        for ((etf, alloc) in results)
            for ((k, v) in etf.exp)
                regionSplit[k] = (regionSplit[k] ?: 0.0) + (v / 100.0) * (alloc / 100.0)
        return ResolvedPlan(
            plan = plan,
            results = results,
            blendedTer = results.sumOf { it.etf.ter * it.alloc / 100.0 },
            blendedDiv = results.sumOf { it.etf.divY * it.alloc / 100.0 },
            blendedReturn = results.sumOf { it.etf.expReturn * it.alloc / 100.0 },
            regionSplit = regionSplit,
        )
    }

    fun recommend(req: RecommendationRequest): Recommendation =
        compute(req) ?: Recommendation(emptyList(), emptyMap(), emptyMap(), 0.0, 0.0, 0.0, empty = true)

    private fun buildTarget(req: RecommendationRequest): Map<String, Double> {
        val target = HashMap<String, Double>()
        fun add(mapTo: Map<String, Double>, weight: Double) {
            for ((k, v) in mapTo) target[k] = (target[k] ?: 0.0) + v * weight
        }

        if (req.mode == "simple") {
            val (dev, em, sc) = req.simpleAlloc
            val total = dev + em + sc
            if (total == 0.0) return emptyMap()
            add(regionRepo.byKey("dev")!!.mapTo, dev / total)
            add(regionRepo.byKey("em")!!.mapTo, em / total)
            add(regionRepo.byKey("sc")!!.mapTo, sc / total)
        } else {
            if (req.regions.isEmpty()) return emptyMap()
            val specified = req.regions.sumOf { it.pct }
            if (specified == 0.0) return emptyMap()
            for (ur in req.regions) {
                val region = regionRepo.byKey(ur.key) ?: continue
                add(region.mapTo, ur.pct / max(specified, 100.0))
            }
            val rest = max(0.0, 100.0 - specified) / 100.0
            if (rest > 0.01) add(regionRepo.byKey("dev")!!.mapTo, rest)
        }

        val s = target.values.sum()
        if (s == 0.0) return emptyMap()
        return target.mapValues { it.value / s }
    }

    private fun scoreEtf(etf: Etf, divPref: Double, remaining: Map<String, Double>, totalRem: Double): Double {
        var cov = 0.0
        for ((k, v) in etf.exp) {
            val remFrac = (remaining[k] ?: 0.0) / max(totalRem, 0.001)
            cov += minOf(v / 100.0, remFrac)
        }
        val divScore = when {
            divPref == 0.0 -> if (etf.acc) 1.0 else 0.05
            divPref <= 1.5 -> if (etf.acc) 0.7 else max(0.0, 1 - abs(etf.divY - divPref) / 2)
            else -> {
                val diff = abs(etf.divY - divPref)
                var sc = max(0.0, 1 - diff / max(divPref, 1.0))
                if (etf.acc) sc *= 0.15
                sc
            }
        }
        return cov * 0.72 + divScore * 0.28
    }

    private fun optimizeWeights(etfs: List<Etf>, target: Map<String, Double>, divPref: Double): DoubleArray {
        val n = etfs.size
        val minW = 0.05
        val w = DoubleArray(n) { 1.0 / n }

        repeat(500) {
            val actual = HashMap<String, Double>()
            for (i in 0 until n)
                for ((k, v) in etfs[i].exp)
                    actual[k] = (actual[k] ?: 0.0) + (v / 100.0) * w[i]

            val grad = DoubleArray(n)
            for ((k, t) in target) {
                val err = (actual[k] ?: 0.0) - t
                for (i in 0 until n) grad[i] += 2 * err * (etfs[i].exp[k] ?: 0.0) / 100.0
            }
            if (divPref > 0) {
                var bd = 0.0
                for (i in 0 until n) bd += w[i] * etfs[i].divY
                val de = (bd - divPref) * 0.4
                for (i in 0 until n) grad[i] += de * etfs[i].divY
            }
            val lr = 0.025
            for (i in 0 until n) w[i] = max(minW, w[i] - lr * grad[i])
            val s = w.sum()
            for (i in 0 until n) w[i] /= s
        }
        return w
    }

    private fun compute(req: RecommendationRequest): Recommendation? {
        val target = buildTarget(req)
        if (target.isEmpty()) return null

        val divPref = req.divPref
        val pool = etfRepo.findAll().filter { etf ->
            if (divPref == 0.0 && !etf.acc) return@filter false
            if (divPref >= 2.5 && etf.acc && etf.ticker !in listOf("VWCE", "XMAW", "IUSN")) return@filter false
            true
        }

        val selected = ArrayList<Etf>()
        val remaining = HashMap(target)

        for (round in 0 until 4) {
            val totalRem = remaining.values.sum()
            if (totalRem < 0.02) break

            var best: Etf? = null
            var bestScore = -1.0
            for (etf in pool) {
                if (selected.any { it.ticker == etf.ticker }) continue
                val score = scoreEtf(etf, divPref, remaining, totalRem)
                if (score > bestScore) { bestScore = score; best = etf }
            }
            if (best == null || bestScore < 0.08) break
            selected.add(best)

            val etfTotal = best.exp.values.sum()
            for ((k, v) in best.exp)
                remaining[k] = max(0.0, (remaining[k] ?: 0.0) - (v / 100.0) * minOf(totalRem, etfTotal / 100.0))
        }

        if (selected.isEmpty()) return Recommendation(emptyList(), emptyMap(), target, 0.0, 0.0, 0.0, empty = true)

        val weights = optimizeWeights(selected, target, divPref)
        val allocs = IntArray(selected.size) { (weights[it] * 20).roundToInt() * 5 }
        val aSum = allocs.sum()
        val maxIdx = allocs.indices.maxBy { allocs[it] }
        allocs[maxIdx] += 100 - aSum

        val results = selected.mapIndexed { i, etf -> EtfAllocation(etf, allocs[i]) }

        val actual = HashMap<String, Double>()
        for ((etf, alloc) in results)
            for ((k, v) in etf.exp)
                actual[k] = (actual[k] ?: 0.0) + (v / 100.0) * (alloc / 100.0)

        return Recommendation(
            results = results,
            actual = actual,
            target = target,
            blendedDiv = results.sumOf { it.etf.divY * it.alloc / 100.0 },
            blendedTer = results.sumOf { it.etf.ter * it.alloc / 100.0 },
            blendedReturn = results.sumOf { it.etf.expReturn * it.alloc / 100.0 },
        )
    }
}
