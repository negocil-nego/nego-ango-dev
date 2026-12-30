package com.negocil.ango.dev.common.webhook;

import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

/** Passa os eventos da base de dados para o Kafka, a cada segundo. */
@Component
public class OutboxPublisher {

	private static final Logger log = LoggerFactory.getLogger(OutboxPublisher.class);

	private static final int BATCH = 100;

	private final OutboxRepository outbox;

	private final KafkaTemplate<String, String> kafka;

	private final TransactionTemplate transaction;

	public OutboxPublisher(OutboxRepository outbox, KafkaTemplate<String, String> kafka,
			TransactionTemplate transaction) {
		this.outbox = outbox;
		this.kafka = kafka;
		this.transaction = transaction;
	}

	@Scheduled(fixedDelay = 1000)
	void publish() {
		try {
			while (Boolean.TRUE.equals(transaction.execute((status) -> publishBatch()))) {
				// Continua enquanto houver lotes completos.
			}
		}
		catch (Exception exception) {
			log.warn("O Kafka não aceitou os eventos. Nova tentativa dentro de um segundo. ({})",
					exception.getMessage());
		}
	}

	/** Só apaga depois da confirmação. Se falhar, a transacção é anulada e os eventos ficam. */
	private boolean publishBatch() {
		List<OutboxEvent> events = outbox.lockNext(BATCH);
		CompletableFuture<?>[] sent = events.stream()
			.map((event) -> kafka.send(event.getTopic(), event.getEventKey(), event.getPayload()))
			.toArray(CompletableFuture[]::new);
		CompletableFuture.allOf(sent).orTimeout(20, TimeUnit.SECONDS).join();
		outbox.deleteAllInBatch(events);
		return events.size() == BATCH;
	}

}
