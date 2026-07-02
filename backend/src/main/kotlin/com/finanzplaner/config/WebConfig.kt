package com.finanzplaner.config

import org.springframework.beans.factory.annotation.Value
import org.springframework.context.annotation.Configuration
import org.springframework.web.servlet.config.annotation.CorsRegistry
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer

/**
 * CORS-Konfiguration. Die erlaubte Origin steht in `application.properties`
 * (`app.cors.allowed-origin`) statt hart im Code.
 */
@Configuration
class WebConfig(
    @Value("\${app.cors.allowed-origin}") private val allowedOrigin: String,
) : WebMvcConfigurer {

    override fun addCorsMappings(registry: CorsRegistry) {
        // Kommaseparierte Liste: Web-Origin(s) + native WebView-Origins (capacitor://localhost, https://localhost)
        registry.addMapping("/api/**")
            .allowedOrigins(*allowedOrigin.split(",").map { it.trim() }.toTypedArray())
            .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
    }
}
