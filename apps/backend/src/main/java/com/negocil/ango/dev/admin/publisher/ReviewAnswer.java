package com.negocil.ango.dev.admin.publisher;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

/** O que é igual nas respostas a contratos e a dados. Leva a revisão que o administrador viu, para não aprovar outra. */
final class ReviewAnswer {

	private ReviewAnswer() {
	}

	record Approval(int revision) {
	}

	record Rejection(int revision, @NotBlank @Size(max = 500) String reason) {
	}

	static PageRequest oldestFirst(int page) {
		return PageRequest.of(Math.max(page, 0), 20, Sort.by("submittedAt"));
	}

}
