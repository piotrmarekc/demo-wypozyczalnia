package com.example.wypozyczalnia;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Clock;
import java.time.Duration;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * Ryzyko #1 z context/foundation/test-plan.md: dwie (i więcej) osoby wypożyczają ten sam
 * egzemplarz na nakładający się termin w tej samej chwili.
 *
 * <p>
 * Wyrocznia pochodzi z PRD, nie z kodu: US-01 AC „przy równoczesnych żądaniach przyjęte zostaje
 * co najwyżej jedno; drugie dostaje 409” oraz NFR „pozostałe dostają odmowę”. Wolny egzemplarz,
 * więc dokładnie jedno przyjęte.
 *
 * <p>
 * Prawdziwe HTTP (losowy port) i prawdziwy PostgreSQL z Testcontainers: każde żądanie idzie
 * własnym wątkiem serwera i własnym połączeniem z puli, jak w produkcji.
 */
@Import(TestcontainersConfiguration.class)
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class ConcurrentLoanTests {

	static final int REQUESTS = 10;

	static final long EQUIPMENT_ID = 1;

	@Value("${local.server.port}")
	int port;

	@Autowired
	JdbcTemplate jdbc;

	@Autowired
	Clock clock;

	final HttpClient http = HttpClient.newBuilder()
		.version(HttpClient.Version.HTTP_1_1)
		.connectTimeout(Duration.ofSeconds(5))
		.build();

	@BeforeEach
	void cleanLoans() {
		jdbc.update("DELETE FROM loan");
	}

	@Test
	void tenSimultaneousOverlappingLoansOfSameEquipmentYieldExactlyOneCreatedAndNine409() throws Exception {
		LocalDate d = LocalDate.now(clock).plusDays(1);
		// Różne, ale nakładające się zakresy; wszystkie zawierają dzień d+2, więc każde dwa kolidują.
		List<HttpRequest> requests = new ArrayList<>();
		for (int i = 0; i < REQUESTS; i++) {
			LocalDate start = d.plusDays(i % 3); // d, d+1, d+2
			LocalDate end = d.plusDays(3 + i % 2); // d+3, d+4
			long userId = 1 + i % 5; // pięciu różnych pracowników z danych startowych
			requests.add(loanRequest(userId, start, end));
		}

		List<Integer> statuses = fireSimultaneously(requests);

		Map<Integer, Long> byStatus = statuses.stream()
			.collect(Collectors.groupingBy(Function.identity(), Collectors.counting()));
		assertThat(byStatus).as("rozkład statusów HTTP: %s", byStatus)
			.containsOnlyKeys(201, 409)
			.containsEntry(201, 1L)
			.containsEntry(409, (long) REQUESTS - 1);

		Integer activeLoans = jdbc.queryForObject(
				"SELECT count(*) FROM loan WHERE equipment_id = ? AND returned_at IS NULL", Integer.class,
				EQUIPMENT_ID);
		assertThat(activeLoans).as("aktywne wypożyczenia egzemplarza w bazie").isEqualTo(1);
	}

	private HttpRequest loanRequest(long userId, LocalDate start, LocalDate end) {
		String body = """
				{"equipmentId":%d,"startDate":"%s","endDate":"%s"}""".formatted(EQUIPMENT_ID, start, end);
		return HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/api/loans"))
			.timeout(Duration.ofSeconds(20))
			.header("Content-Type", "application/json")
			.header("X-User-Id", Long.toString(userId))
			.POST(HttpRequest.BodyPublishers.ofString(body))
			.build();
	}

	/** Wszystkie wątki czekają na jeden sygnał startu, żeby żądania naprawdę się nakładały. */
	private List<Integer> fireSimultaneously(List<HttpRequest> requests) throws Exception {
		ExecutorService pool = Executors.newFixedThreadPool(requests.size());
		try {
			CountDownLatch ready = new CountDownLatch(requests.size());
			CountDownLatch start = new CountDownLatch(1);
			List<Future<Integer>> futures = new ArrayList<>();
			for (HttpRequest request : requests) {
				futures.add(pool.submit(() -> {
					ready.countDown();
					start.await();
					return http.send(request, HttpResponse.BodyHandlers.discarding()).statusCode();
				}));
			}
			assertThat(ready.await(10, TimeUnit.SECONDS)).as("wątki gotowe").isTrue();
			start.countDown();
			List<Integer> statuses = new ArrayList<>();
			for (Future<Integer> f : futures) {
				statuses.add(f.get(30, TimeUnit.SECONDS));
			}
			return statuses;
		}
		finally {
			pool.shutdownNow();
		}
	}

}
