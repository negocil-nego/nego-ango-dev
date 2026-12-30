package com.negocil.ango.dev.common.core;

import java.time.Clock;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Conta pedidos por minuto. A contagem fica na memória, por isso cada instância do
 * backend tem a sua.
 */
@Component
public class RateLimiter {

	private record Window(long minute, int count) {
	}

	private final ConcurrentMap<String, Window> windows = new ConcurrentHashMap<>();

	private final Clock clock = Clock.systemUTC();

	public void check(String key, int limitPerMinute) {
		long minute = currentMinute();
		Window window = windows.merge(key, new Window(minute, 1), (current, first) -> (current.minute() == minute)
				? new Window(minute, current.count() + 1) : first);
		if (window.count() > limitPerMinute) {
			throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Demasiados pedidos. Aguarde um minuto.");
		}
	}

	@Scheduled(fixedDelay = 60_000)
	void removeExpired() {
		long minute = currentMinute();
		windows.values().removeIf((window) -> window.minute() < minute);
	}

	private long currentMinute() {
		return clock.millis() / 60_000;
	}

}
