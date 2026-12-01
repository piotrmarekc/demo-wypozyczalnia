package com.example.wypozyczalnia.equipment;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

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

	/**
	 * Blokuje wiersz egzemplarza do końca transakcji. Równoczesne wypożyczenia tego samego
	 * egzemplarza czekają w kolejce zamiast zakleszczać się na sprawdzaniu {@code loan_no_overlap}
	 * (SQLState 40P01 → 500); następne w kolejce widzi zatwierdzone wypożyczenie i dostaje 23P01 → 409.
	 * Ograniczenie w bazie pozostaje jedyną regułą konfliktu.
	 */
	@Query(nativeQuery = true, value = "SELECT id FROM equipment WHERE id = :id FOR UPDATE")
	Optional<Long> lockById(@Param("id") Long id);

}
