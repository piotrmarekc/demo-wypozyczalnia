package com.example.wypozyczalnia.loan;

import java.time.Instant;
import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "loan")
public class Loan {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "equipment_id", nullable = false)
	private Long equipmentId;

	@Column(name = "user_id", nullable = false)
	private Long userId;

	@Column(name = "start_date", nullable = false)
	private LocalDate startDate;

	@Column(name = "end_date", nullable = false)
	private LocalDate endDate;

	@Column(name = "returned_at")
	private Instant returnedAt;

	protected Loan() {
	}

	Loan(Long equipmentId, Long userId, LocalDate startDate, LocalDate endDate) {
		this.equipmentId = equipmentId;
		this.userId = userId;
		this.startDate = startDate;
		this.endDate = endDate;
	}

	public Long getId() {
		return id;
	}

	public Long getEquipmentId() {
		return equipmentId;
	}

	public Long getUserId() {
		return userId;
	}

	public LocalDate getStartDate() {
		return startDate;
	}

	public LocalDate getEndDate() {
		return endDate;
	}

	public Instant getReturnedAt() {
		return returnedAt;
	}

}
