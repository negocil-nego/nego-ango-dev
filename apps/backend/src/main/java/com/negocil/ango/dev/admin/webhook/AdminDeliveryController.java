package com.negocil.ango.dev.admin.webhook;

import com.negocil.ango.dev.admin.audit.AuditAction;
import com.negocil.ango.dev.admin.audit.AuditLog;
import com.negocil.ango.dev.admin.config.Requires;
import com.negocil.ango.dev.common.auth.Permission;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.PageResponse;
import com.negocil.ango.dev.common.webhook.DeliveryStatus;
import com.negocil.ango.dev.common.webhook.WebhookDelivery;
import com.negocil.ango.dev.common.webhook.WebhookDeliveryRepository;
import com.negocil.ango.dev.common.webhook.WebhookOutbox;
import java.time.Instant;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Entregas que esgotaram as tentativas. Não mostra os valores submetidos, que são do cliente. */
@RestController
@RequestMapping("/api/admin/deliveries")
public class AdminDeliveryController {

	private final WebhookDeliveryRepository deliveries;

	private final WebhookOutbox outbox;

	private final AuditLog audit;

	public AdminDeliveryController(WebhookDeliveryRepository deliveries, WebhookOutbox outbox, AuditLog audit) {
		this.audit = audit;
		this.deliveries = deliveries;
		this.outbox = outbox;
	}

	public record DeadDelivery(UUID id, String projectName, String serviceName, int attempts, String lastError,
			Instant updatedAt) {

		static DeadDelivery of(WebhookDelivery delivery) {
			return new DeadDelivery(delivery.getUuid(), delivery.getSubmission().getProject().getName(),
					delivery.getSubmission().getServiceName(), delivery.getAttempts(), delivery.getLastError(),
					delivery.getUpdatedAt());
		}

	}

	@GetMapping
	@Requires(Permission.DELIVERIES_VIEW)
	PageResponse<DeadDelivery> dead(@RequestParam(defaultValue = "0") int page) {
		return PageResponse.of(deliveries.findByStatusOrderByUpdatedAtDesc(DeliveryStatus.DEAD,
				PageRequest.of(Math.max(page, 0), 25)), DeadDelivery::of);
	}

	@PostMapping("/{id}/retry")
	@ResponseStatus(HttpStatus.ACCEPTED)
	@Requires(Permission.DELIVERIES_MANAGE)
	void retry(@AuthenticationPrincipal User admin, @PathVariable UUID id) {
		outbox.retry(id);
		audit.record(admin, AuditAction.DELIVERY_RETRIED, id.toString());
	}

}
