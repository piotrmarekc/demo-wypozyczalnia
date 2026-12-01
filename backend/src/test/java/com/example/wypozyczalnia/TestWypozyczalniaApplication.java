package com.example.wypozyczalnia;

import org.springframework.boot.SpringApplication;

public class TestWypozyczalniaApplication {

	public static void main(String[] args) {
		SpringApplication.from(WypozyczalniaApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
