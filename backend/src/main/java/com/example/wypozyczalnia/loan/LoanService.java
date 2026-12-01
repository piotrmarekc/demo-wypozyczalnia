package com.example.wypozyczalnia.loan;

import java.time.Clock;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

import com.example.wypozyczalnia.equipment.EquipmentRepository;
import com.example.wypozyczalnia.user.AppUserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Walidacje biznesowe (400) są tutaj. Konfliktu terminów serwis NIE sprawdza:
 * egzekwuje go ograniczenie {@code loan_no_overlap} w bazie, a naruszenie
 * tłumaczy na 409 {@code ApiExceptionHandler}.
 */
@Service
public class LoanService {

	static final int MAX_DAYS = 14;

	private final LoanRepository loans;

	private final EquipmentRepository equipment;

	private final AppUserRepository users;

	private final Clock clock;

	LoanService(LoanRepository loans, EquipmentRepository equipment, AppUserRepository users, Clock clock) {
		this.loans = loans;
		this.equipment = equipment;
		this.users = users;
		this.clock = clock;
	}

	@Transactional
	public Loan create(Long userId, Long equipmentId, LocalDate startDate, LocalDate endDate) {
		if (userId == null || !users.existsById(userId)) {
			throw badRequest("Wybierz użytkownika z listy (brak lub nieznany nagłówek X-User-Id).");
		}
		// Blokada wiersza szereguje równoczesne wypożyczenia tego egzemplarza (zob. lockById).
		if (equipment.lockById(equipmentId).isEmpty()) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Nie znaleziono sprzętu o id " + equipmentId + ".");
		}
		if (startDate.isBefore(LocalDate.now(clock))) {
			throw badRequest("Nie można wypożyczyć sprzętu z datą w przeszłości.");
		}
		if (!endDate.isAfter(startDate)) {
			throw badRequest("Data zwrotu musi być późniejsza niż data wypożyczenia.");
		}
		if (ChronoUnit.DAYS.between(startDate, endDate) > MAX_DAYS) {
			throw badRequest("Wypożyczenie może trwać najwyżej 14 dni.");
		}
		// saveAndFlush: naruszenie ograniczenia ma wyjść w trakcie żądania, nie przy commicie.
		return loans.saveAndFlush(new Loan(equipmentId, userId, startDate, endDate));
	}

	private static ResponseStatusException badRequest(String detail) {
		return new ResponseStatusException(HttpStatus.BAD_REQUEST, detail);
	}

}
