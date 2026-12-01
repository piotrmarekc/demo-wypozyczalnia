package com.example.wypozyczalnia.equipment;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/equipment")
class EquipmentController {

	private final EquipmentRepository equipment;

	private final Clock clock;

	EquipmentController(EquipmentRepository equipment, Clock clock) {
		this.equipment = equipment;
		this.clock = clock;
	}

	@GetMapping
	List<EquipmentResponse> list(
			@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
			@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
		LocalDate start = (from != null) ? from : LocalDate.now(clock);
		LocalDate end = (to != null) ? to : start.plusDays(1);
		if (!end.isAfter(start)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"Data zwrotu musi być późniejsza niż data wypożyczenia.");
		}
		return equipment.findAllWithAvailability(start, end)
			.stream()
			.map(e -> new EquipmentResponse(e.getId(), e.getName(), e.getCategory(), e.getAvailable()))
			.toList();
	}

	record EquipmentResponse(Long id, String name, String category, boolean available) {
	}

}
