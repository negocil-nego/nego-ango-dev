package com.negocil.ango.dev.common.webhook;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/** Mensagem à espera de seguir para o Kafka. É apagada depois de o Kafka a confirmar. */
@Entity
@Table(name = "outbox_events")
public class OutboxEvent {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String topic;

	private String eventKey;

	private String payload;

	private Instant createdAt = Instant.now();

	protected OutboxEvent() {
	}

	OutboxEvent(String topic, String eventKey, String payload) {
		this.topic = topic;
		this.eventKey = eventKey;
		this.payload = payload;
	}

	String getTopic() {
		return topic;
	}

	String getEventKey() {
		return eventKey;
	}

	String getPayload() {
		return payload;
	}

}
