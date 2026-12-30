package com.negocil.ango.dev.common.webhook;

import java.io.IOException;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.BackOff;
import org.springframework.kafka.annotation.DltHandler;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.annotation.RetryableTopic;
import org.springframework.stereotype.Component;

/**
 * Consome o tópico e entrega os webhooks. Uma falha passa a mensagem para um tópico de
 * repetição, com esperas cada vez maiores, e a fila principal segue sem parar.
 */
@Component
public class WebhookListener {

	private static final Logger log = LoggerFactory.getLogger(WebhookListener.class);

	private final WebhookDeliveryRepository deliveries;

	private final WebhookSender sender;

	public WebhookListener(WebhookDeliveryRepository deliveries, WebhookSender sender) {
		this.deliveries = deliveries;
		this.sender = sender;
	}

	static class DeliveryFailedException extends RuntimeException {

		DeliveryFailedException(UUID id, String reason) {
			super("Entrega " + id + " falhou: " + reason);
		}

	}

	@RetryableTopic(attempts = "${ango.webhooks.attempts}",
			backOff = @BackOff(delayString = "${ango.webhooks.first-delay-ms}",
					multiplierString = "${ango.webhooks.delay-multiplier}",
					maxDelayString = "${ango.webhooks.max-delay-ms}"))
	@KafkaListener(topics = WebhookOutbox.TOPIC)
	void deliver(String deliveryId) throws InterruptedException {
		WebhookDelivery delivery = deliveries.findByUuid(UUID.fromString(deliveryId)).orElse(null);
		// O Kafka pode entregar a mesma mensagem mais de uma vez.
		if (delivery == null || delivery.getStatus() == DeliveryStatus.DELIVERED) {
			return;
		}
		if (delivery.getSubmission().getProject().getWebhookUrl() == null) {
			delivery.skipped();
			deliveries.save(delivery);
			return;
		}
		// O pedido HTTP corre fora de qualquer transacção, para não prender ligações à base de dados.
		try {
			sender.send(delivery);
			delivery.delivered();
			deliveries.save(delivery);
		}
		catch (IOException exception) {
			String reason = (exception.getMessage() != null) ? exception.getMessage()
					: exception.getClass().getSimpleName();
			delivery.failed(reason);
			deliveries.save(delivery);
			throw new DeliveryFailedException(delivery.getUuid(), reason);
		}
	}

	@DltHandler
	void giveUp(String deliveryId) {
		deliveries.findByUuid(UUID.fromString(deliveryId)).ifPresent((delivery) -> {
			delivery.dead();
			deliveries.save(delivery);
			log.warn("Entrega {} desistiu após {} tentativas.", deliveryId, delivery.getAttempts());
		});
	}

}
