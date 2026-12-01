package com.example.wypozyczalnia;

import java.sql.SQLException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/**
 * Błędy API jako ProblemDetail (RFC 9457) z polskim {@code detail}.
 * Konflikt terminów (409) pochodzi wyłącznie z ograniczenia {@code loan_no_overlap} w bazie.
 */
@RestControllerAdvice
class ApiExceptionHandler extends ResponseEntityExceptionHandler {

	static final String EXCLUSION_VIOLATION = "23P01";

	static final String CHECK_VIOLATION = "23514";

	private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

	@ExceptionHandler(DataIntegrityViolationException.class)
	ProblemDetail handleIntegrityViolation(DataIntegrityViolationException ex) {
		String sqlState = sqlState(ex);
		if (EXCLUSION_VIOLATION.equals(sqlState)) {
			return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
					"Ten sprzęt jest już wypożyczony w wybranym terminie. Wybierz inny termin lub inny egzemplarz.");
		}
		if (CHECK_VIOLATION.equals(sqlState)) {
			return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Nieprawidłowy zakres dat wypożyczenia.");
		}
		log.error("Nieobsłużone naruszenie integralności danych (SQLState {})", sqlState, ex);
		return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR,
				"Nie udało się zapisać wypożyczenia.");
	}

	private static String sqlState(Throwable ex) {
		for (Throwable cause = ex; cause != null; cause = cause.getCause()) {
			if (cause instanceof SQLException sql && sql.getSQLState() != null) {
				return sql.getSQLState();
			}
		}
		return null;
	}

}
