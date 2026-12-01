package com.example.wypozyczalnia.equipment;

/** Projekcja: egzemplarz z flagą dostępności w zakresie [from, to). */
public interface EquipmentAvailability {

	Long getId();

	String getName();

	String getCategory();

	boolean getAvailable();

}
