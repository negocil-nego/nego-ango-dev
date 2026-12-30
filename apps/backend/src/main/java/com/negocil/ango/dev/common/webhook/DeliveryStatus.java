package com.negocil.ango.dev.common.webhook;

public enum DeliveryStatus {

	/** À espera do primeiro envio. */
	PENDING,
	/** Falhou e vai ser repetido. */
	RETRYING,
	/** O sistema do cliente respondeu 2xx. */
	DELIVERED,
	/** Esgotou as tentativas. */
	DEAD,
	/** O projecto não tem endereço de webhook. */
	SKIPPED

}
