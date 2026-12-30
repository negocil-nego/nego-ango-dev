package com.negocil.ango.dev.client.submission;

import com.negocil.ango.dev.common.webhook.DeliveryStatus;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/** Os números por cima da tabela. Os serviços vêm do mais para o menos usado. */
record SubmissionSummary(long total, Map<DeliveryStatus, Long> byStatus, List<ServiceTotal> services) {

	/** {@code logo} é o actual. Fica nulo se o serviço já não existir ou não tiver logótipo. */
	record ServiceTotal(UUID id, String name, String logo, long submissions) {
	}

}
