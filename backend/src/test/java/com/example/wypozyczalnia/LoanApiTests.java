package com.example.wypozyczalnia;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Clock;
import java.time.LocalDate;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

/** POST /api/loans na prawdziwym PostgreSQL (Testcontainers). Daty względem zegara aplikacji. */
@Import(TestcontainersConfiguration.class)
@SpringBootTest
@AutoConfigureMockMvc
class LoanApiTests {

	@Autowired
	MockMvc mvc;

	@Autowired
	JdbcTemplate jdbc;

	@Autowired
	Clock clock;

	LocalDate today;

	@BeforeEach
	void setUp() {
		jdbc.update("DELETE FROM loan");
		today = LocalDate.now(clock);
	}

	@Test
	void freeSlotIsCreated() throws Exception {
		LocalDate d = today.plusDays(1);
		postLoan("1", 1, d, d.plusDays(2)).andExpect(status().isCreated())
			.andExpect(jsonPath("$.id").isNumber())
			.andExpect(jsonPath("$.equipmentId").value(1))
			.andExpect(jsonPath("$.userId").value(1))
			.andExpect(jsonPath("$.startDate").value(d.toString()))
			.andExpect(jsonPath("$.endDate").value(d.plusDays(2).toString()));
	}

	@Test
	void overlappingLoanOfSameEquipmentIsRejectedWith409() throws Exception {
		LocalDate d = today.plusDays(1);
		postLoan("1", 1, d, d.plusDays(3)).andExpect(status().isCreated());

		postLoan("2", 1, d.plusDays(1), d.plusDays(4)).andExpect(status().isConflict())
			.andExpect(jsonPath("$.detail", containsString("już wypożyczony")));
	}

	@Test
	void adjacentHalfOpenRangesAreBothAccepted() throws Exception {
		LocalDate d = today.plusDays(1);
		postLoan("1", 1, d, d.plusDays(3)).andExpect(status().isCreated());
		postLoan("2", 1, d.plusDays(3), d.plusDays(5)).andExpect(status().isCreated());
	}

	@Test
	void sameRangeOnDifferentEquipmentIsAccepted() throws Exception {
		LocalDate d = today.plusDays(1);
		postLoan("1", 1, d, d.plusDays(3)).andExpect(status().isCreated());
		postLoan("2", 2, d, d.plusDays(3)).andExpect(status().isCreated());
	}

	@Test
	void exactly14DaysIsAccepted() throws Exception {
		postLoan("1", 1, today, today.plusDays(14)).andExpect(status().isCreated());
	}

	@Test
	void fifteenDaysIsRejected() throws Exception {
		postLoan("1", 1, today, today.plusDays(15)).andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.detail", containsString("14 dni")));
	}

	@Test
	void emptyRangeIsRejected() throws Exception {
		postLoan("1", 1, today, today).andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.detail", containsString("późniejsza")));
	}

	@Test
	void startInThePastIsRejected() throws Exception {
		postLoan("1", 1, today.minusDays(1), today.plusDays(1)).andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.detail", containsString("przeszłości")));
	}

	@Test
	void missingUserHeaderIsRejected() throws Exception {
		postLoan(null, 1, today, today.plusDays(1)).andExpect(status().isBadRequest());
	}

	@Test
	void unknownEquipmentIsNotFound() throws Exception {
		postLoan("1", 9999, today, today.plusDays(1)).andExpect(status().isNotFound());
	}

	private ResultActions postLoan(String userId, long equipmentId, LocalDate start, LocalDate end) throws Exception {
		var request = post("/api/loans").contentType(MediaType.APPLICATION_JSON)
			.content("""
					{"equipmentId": %d, "startDate": "%s", "endDate": "%s"}
					""".formatted(equipmentId, start, end));
		if (userId != null) {
			request.header("X-User-Id", userId);
		}
		return mvc.perform(request);
	}

}
