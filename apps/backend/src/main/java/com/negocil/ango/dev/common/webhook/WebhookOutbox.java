package com.negocil.ango.dev.common.webhook;

import com.negocil.ango.dev.common.core.ApiException;
import com.negocil.ango.dev.common.submission.Submission;
import java.util.UUID;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Regista o evento na mesma transacção da submissão. Se o Kafka estiver em baixo, o evento
 * espera na base de dados em vez de se perder.
 */
@Component
public class WebhookOutbox {

	public static final String TOPIC = "submissions.created";

	private final OutboxRepository outbox;

	private final WebhookDeliveryRepository deliveries;

	public WebhookOutbox(OutboxRepository outbox, WebhookDeliveryRepository deliveries) {
		this.outbox = outbox;
		this.deliveries = deliveries;
	}

	@Transactional(propagation = Propagation.MANDATORY)
	public void add(Submission submission) {
		enqueue(deliveries.save(new WebhookDelivery(submission)));
	}

	/** Reenvia uma entrega que esgotou as tentativas. */
	@Transactional
	public void retry(UUID deliveryId) {
		WebhookDelivery delivery = deliveries.findByUuid(deliveryId)
			.orElseThrow(() -> ApiException.notFound("Entrega não encontrada."));
		if (delivery.getStatus() != DeliveryStatus.DEAD) {
			throw ApiException.conflict("Só se pode reenviar uma entrega que desistiu.");
		}
		delivery.restart();
		enqueue(delivery);
	}

	private void enqueue(WebhookDelivery delivery) {
		// A chave mantém os eventos do mesmo projecto na mesma partição.
		String key = delivery.getSubmission().getProject().getUuid().toString();
		outbox.save(new OutboxEvent(TOPIC, key, delivery.getUuid().toString()));
	}

}
