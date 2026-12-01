package com.example.wypozyczalnia;

import java.time.Clock;
import java.time.ZoneId;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Jedno źródło "dzisiaj" dla walidacji i testów. */
@Configuration(proxyBeanMethods = false)
class ClockConfig {

	@Bean
	Clock clock() {
		return Clock.system(ZoneId.of("Europe/Warsaw"));
	}

}
