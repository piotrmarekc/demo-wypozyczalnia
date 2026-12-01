package com.example.wypozyczalnia.equipment;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EquipmentRepository extends JpaRepository<Equipment, Long> {

	/**
	 * Ten sam predykat nakładania {@code [)} co ograniczenie {@code loan_no_overlap},
	 * więc lista i odmowa 409 nie mogą sobie przeczyć.
	 */
	@Query(nativeQuery = true, value = """
			SELECT e.id AS id, e.name AS name, e.category AS category,
			       NOT EXISTS (
			           SELECT 1 FROM loan l
			           WHERE l.equipment_id = e.id
			             AND l.returned_at IS NULL
			             AND daterange(l.start_date, l.end_date, '[)')
			                 && daterange(CAST(:from AS date), CAST(:to AS date), '[)')
			       ) AS available
			FROM equipment e
			ORDER BY e.id
			""")
	List<EquipmentAvailability> findAllWithAvailability(@Param("from") LocalDate from, @Param("to") LocalDate to);

}
