package com.negocil.ango.dev.admin.audit;

import com.negocil.ango.dev.admin.config.Requires;
import com.negocil.ango.dev.common.auth.Permission;
import com.negocil.ango.dev.common.core.PageResponse;
import java.time.Instant;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/audit")
class AdminAuditController {

	private final AuditEntryRepository entries;

	AdminAuditController(AuditEntryRepository entries) {
		this.entries = entries;
	}

	public record AuditResponse(UUID id, String userName, AuditAction action, String target, Instant createdAt) {

		static AuditResponse of(AuditEntry entry) {
			return new AuditResponse(entry.getUuid(), entry.getUser().getName(), entry.getAction(), entry.getTarget(),
					entry.getCreatedAt());
		}

	}

	@GetMapping
	@Requires(Permission.AUDIT_VIEW)
	PageResponse<AuditResponse> list(@RequestParam(defaultValue = "0") int page) {
		return PageResponse.of(entries.findAll(PageRequest.of(Math.max(page, 0), 50, Sort.by("id").descending())),
				AuditResponse::of);
	}

}
