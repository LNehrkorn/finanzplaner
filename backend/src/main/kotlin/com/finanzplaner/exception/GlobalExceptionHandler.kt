package com.finanzplaner.exception

import org.slf4j.LoggerFactory
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.ErrorResponseException
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.RestControllerAdvice
import org.springframework.web.servlet.resource.NoResourceFoundException

data class ErrorResponse(val error: String, val status: Int)

@RestControllerAdvice
class GlobalExceptionHandler {

    private val log = LoggerFactory.getLogger(javaClass)

    @ExceptionHandler(IllegalArgumentException::class)
    fun handleBadRequest(ex: IllegalArgumentException): ResponseEntity<ErrorResponse> =
        ResponseEntity.status(HttpStatus.BAD_REQUEST)
            .body(ErrorResponse(ex.message ?: "Ungültige Anfrage", 400))

    // 404 (z.B. unbekannte Route oder fehlende statische Ressource) bleibt 404, nicht 500.
    @ExceptionHandler(NoResourceFoundException::class, ErrorResponseException::class)
    fun handleNotFound(ex: Exception): ResponseEntity<ErrorResponse> {
        val status = (ex as? ErrorResponseException)?.statusCode ?: HttpStatus.NOT_FOUND
        return ResponseEntity.status(status).body(ErrorResponse("Nicht gefunden", status.value()))
    }

    @ExceptionHandler(Exception::class)
    fun handleGeneric(ex: Exception): ResponseEntity<ErrorResponse> {
        log.error("Unbehandelte Exception", ex)
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(ErrorResponse("Interner Serverfehler", 500))
    }
}
