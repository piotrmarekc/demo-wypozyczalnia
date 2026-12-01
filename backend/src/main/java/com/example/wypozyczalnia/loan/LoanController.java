package com.example.wypozyczalnia.loan;

import java.time.LocalDate;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/loans")
class LoanController {

	private final LoanService loans;

	LoanController(LoanService loans) {
		this.loans = loans;
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	LoanResponse create(@RequestHeader(name = "X-User-Id", required = false) Long userId,
			@Valid @RequestBody LoanRequest request) {
		Loan loan = loans.create(userId, request.equipmentId(), request.startDate(), request.endDate());
		return new LoanResponse(loan.getId(), loan.getEquipmentId(), loan.getUserId(), loan.getStartDate(),
				loan.getEndDate());
	}

	record LoanRequest(@NotNull Long equipmentId, @NotNull LocalDate startDate, @NotNull LocalDate endDate) {
	}

	record LoanResponse(Long id, Long equipmentId, Long userId, LocalDate startDate, LocalDate endDate) {
	}

}
