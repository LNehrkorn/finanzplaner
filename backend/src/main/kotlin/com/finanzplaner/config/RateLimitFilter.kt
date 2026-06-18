package com.finanzplaner.config

import io.github.bucket4j.Bandwidth
import io.github.bucket4j.Bucket
import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.stereotype.Component
import org.springframework.web.filter.OncePerRequestFilter
import java.time.Duration
import java.util.concurrent.ConcurrentHashMap

@Component
class RateLimitFilter : OncePerRequestFilter() {

    // ponytail: In-Memory pro IP, kein Redis — reicht für ein Single-Instance-Deployment.
    // Upgrade auf Bucket4j + Redis wenn horizontal skaliert wird.
    private val buckets = ConcurrentHashMap<String, Bucket>()

    private fun newBucket(): Bucket = Bucket.builder()
        .addLimit(Bandwidth.simple(60, Duration.ofMinutes(1)))
        .build()

    override fun doFilterInternal(
        request: HttpServletRequest,
        response: HttpServletResponse,
        chain: FilterChain,
    ) {
        if (!request.requestURI.startsWith("/api/")) {
            chain.doFilter(request, response)
            return
        }
        val ip = request.remoteAddr
        val bucket = buckets.computeIfAbsent(ip) { newBucket() }
        if (bucket.tryConsume(1)) {
            chain.doFilter(request, response)
        } else {
            response.status = 429
            response.contentType = "application/json"
            response.writer.write("""{"error":"Too many requests","status":429}""")
        }
    }
}
