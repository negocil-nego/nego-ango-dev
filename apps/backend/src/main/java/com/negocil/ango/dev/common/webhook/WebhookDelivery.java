package com.negocil.ango.dev.common.webhook;

import com.negocil.ango.dev.common.core.BaseEntity;
import com.negocil.ango.dev.common.submission.Submission;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import java.time.Instant;

/** Estado da entrega de uma submissão. O uuid é o identificador que o cliente usa para ignorar repetições. */
@Entity
@Table(name = "webhook_deliveries")
public class WebhookDelivery extends BaseEntity {

	private static final int MAX_ERROR_LENGTH = 500;

	@OneToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "submission_id")
	private Submission submission;

	@Enumerated(EnumType.STRING)
	private DeliveryStatus status = DeliveryStatus.PENDING;

	private int attempts;

	private String lastError;

	private Instant updatedAt = Instant.now();

	protected WebhookDelivery() {
	}

	WebhookDelivery(Submission submission) {
		this.submission = submission;
	}

	void delivered() {
		attempts++;
		change(DeliveryStatus.DELIVERED, null);
	}

	void failed(String error) {
		attempts++;
		change(DeliveryStatus.RETRYING, error);
	}

	void dead() {
		change(DeliveryStatus.DEAD, lastError);
	}

	void skipped() {
		change(DeliveryStatus.SKIPPED, null);
	}

	void restart() {
		change(DeliveryStatus.PENDING, lastError);
	}

	private void change(DeliveryStatus status, String error) {
		this.status = status;
		this.lastError = (error != null && error.length() > MAX_ERROR_LENGTH) ? error.substring(0, MAX_ERROR_LENGTH)
				: error;
		this.updatedAt = Instant.now();
	}

	public Submission getSubmission() {
		return submission;
	}

	public DeliveryStatus getStatus() {
		return status;
	}

	public int getAttempts() {
		return attempts;
	}

	public String getLastError() {
		return lastError;
	}

	public Instant getUpdatedAt() {
		return updatedAt;
	}

}
