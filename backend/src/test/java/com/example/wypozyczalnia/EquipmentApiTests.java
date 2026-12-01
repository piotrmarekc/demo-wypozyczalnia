package com.example.wypozyczalnia;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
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
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;

/** GET /api/equipment (dostępność w zakresie [from, to)) i GET /api/users. */
@Import(TestcontainersConfiguration.class)
@SpringBootTest
@AutoConfigureMockMvc
class EquipmentApiTests {

	@Autowired
	MockMvc mvc;

	@Autowired
	JdbcTemplate jdbc;

	@Autowired
	Clock clock;

	LocalDate d;

	@BeforeEach
	void setUp() {
		jdbc.update("DELETE FROM loan");
		d = LocalDate.now(clock).plusDays(1);
		jdbc.update("INSERT INTO loan (equipment_id, user_id, start_date, end_date) VALUES (1, 1, ?, ?)", d,
				d.plusDays(3));
	}

	@Test
	void loanedEquipmentIsUnavailableInsideItsRange() throws Exception {
		mvc.perform(get("/api/equipment").param("from", d.plusDays(1).toString()).param("to", d.plusDays(2).toString()))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.length()").value(8))
			.andExpect(jsonPath("$[?(@.id == 1)].available").value(false))
			.andExpect(jsonPath("$[?(@.id == 2)].available").value(true));
	}

	@Test
	void loanedEquipmentIsAvailableFromItsReturnDay() throws Exception {
		mvc.perform(get("/api/equipment").param("from", d.plusDays(3).toString()).param("to", d.plusDays(5).toString()))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$[?(@.id == 1)].available").value(true));
	}

	@Test
	void invertedRangeIsRejected() throws Exception {
		mvc.perform(get("/api/equipment").param("from", d.toString()).param("to", d.toString()))
			.andExpect(status().isBadRequest());
	}

	@Test
	void usersAreListed() throws Exception {
		mvc.perform(get("/api/users"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.length()").value(5))
			.andExpect(jsonPath("$[0].name").value("Anna Kowalska"));
	}

}
