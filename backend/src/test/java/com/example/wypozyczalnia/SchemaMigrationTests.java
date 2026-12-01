package com.example.wypozyczalnia;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.sql.SQLException;
import java.time.LocalDate;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * Niezmiennik #1 i walidacje zakresu na poziomie SQL (bez kodu serwisu).
 * Stałe daty z przyszłości: baza nie ma reguły "od >= dziś".
 */
@Import(TestcontainersConfiguration.class)
@SpringBootTest
class SchemaMigrationTests {

	private static final LocalDate D = LocalDate.of(2030, 1, 10);

	@Autowired
	JdbcTemplate jdbc;

	@BeforeEach
	void cleanLoans() {
		jdbc.update("DELETE FROM loan");
	}

	@Test
	void seedDataIsLoaded() {
		assertThat(jdbc.queryForObject("SELECT count(*) FROM app_user", Integer.class)).isEqualTo(5);
		assertThat(jdbc.queryForObject("SELECT count(*) FROM equipment", Integer.class)).isEqualTo(8);
	}

	@Test
	void overlappingActiveLoansOfSameEquipmentAreRejected() {
		insertLoan(1, D, D.plusDays(3));

		assertThatThrownBy(() -> insertLoan(1, D.plusDays(2), D.plusDays(5)))
			.satisfies(e -> assertThat(sqlState(e)).isEqualTo("23P01"));
	}

	@Test
	void adjacentHalfOpenRangesDoNotConflict() {
		insertLoan(1, D, D.plusDays(3));
		insertLoan(1, D.plusDays(3), D.plusDays(5));

		assertThat(loanCount()).isEqualTo(2);
	}

	@Test
	void returnedLoanDoesNotBlockOverlappingLoan() {
		insertLoan(1, D, D.plusDays(3));
		jdbc.update("UPDATE loan SET returned_at = now()");
		insertLoan(1, D.plusDays(1), D.plusDays(2));

		assertThat(loanCount()).isEqualTo(2);
	}

	@Test
	void sameRangeOnDifferentEquipmentIsAccepted() {
		insertLoan(1, D, D.plusDays(3));
		insertLoan(2, D, D.plusDays(3));

		assertThat(loanCount()).isEqualTo(2);
	}

	@Test
	void loanLongerThan14DaysIsRejected() {
		assertThatThrownBy(() -> insertLoan(1, D, D.plusDays(15)))
			.satisfies(e -> assertThat(sqlState(e)).isEqualTo("23514"));
	}

	@Test
	void emptyRangeIsRejected() {
		assertThatThrownBy(() -> insertLoan(1, D, D))
			.satisfies(e -> assertThat(sqlState(e)).isEqualTo("23514"));
	}

	private void insertLoan(long equipmentId, LocalDate start, LocalDate end) {
		jdbc.update("INSERT INTO loan (equipment_id, user_id, start_date, end_date) VALUES (?, 1, ?, ?)",
				equipmentId, start, end);
	}

	private int loanCount() {
		return jdbc.queryForObject("SELECT count(*) FROM loan", Integer.class);
	}

	private static String sqlState(Throwable e) {
		assertThat(e).isInstanceOf(DataAccessException.class);
		Throwable cause = e;
		while (cause != null) {
			if (cause instanceof SQLException sql && sql.getSQLState() != null) {
				return sql.getSQLState();
			}
			cause = cause.getCause();
		}
		return null;
	}

}
