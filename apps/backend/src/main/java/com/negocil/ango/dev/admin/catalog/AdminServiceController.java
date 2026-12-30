package com.negocil.ango.dev.admin.catalog;

import com.negocil.ango.dev.admin.audit.AuditAction;
import com.negocil.ango.dev.admin.audit.AuditLog;
import com.negocil.ango.dev.admin.config.Requires;
import com.negocil.ango.dev.common.auth.Permission;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.catalog.ServiceRequest;
import com.negocil.ango.dev.common.catalog.ServiceResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminServiceController {

	private final PlatformCatalog catalog;

	private final AuditLog audit;

	public AdminServiceController(PlatformCatalog catalog, AuditLog audit) {
		this.catalog = catalog;
		this.audit = audit;
	}

	public record RejectRequest(@NotBlank @Size(max = 500) String reason) {
	}

	@GetMapping("/services")
	@Requires(Permission.SERVICES_VIEW)
	List<ServiceResponse> services() {
		return catalog.all();
	}

	@PostMapping("/services")
	@ResponseStatus(HttpStatus.CREATED)
	@Requires(Permission.SERVICES_MANAGE)
	ServiceResponse createService(@AuthenticationPrincipal User admin, @Valid @RequestBody ServiceRequest request) {
		return recorded(admin, AuditAction.SERVICE_CREATED, catalog.create(UUID.randomUUID(), request));
	}

	@PutMapping("/services/{id}")
	@Requires(Permission.SERVICES_MANAGE)
	ServiceResponse updateService(@AuthenticationPrincipal User admin, @PathVariable UUID id,
			@Valid @RequestBody ServiceRequest request) {
		return recorded(admin, AuditAction.SERVICE_UPDATED, catalog.update(id, request));
	}

	@GetMapping("/reviews")
	@Requires(Permission.REVIEWS_VIEW)
	List<ServiceResponse> reviews() {
		return catalog.inReview();
	}

	@PostMapping("/services/{id}/approve")
	@Requires(Permission.REVIEWS_MANAGE)
	ServiceResponse approve(@AuthenticationPrincipal User admin, @PathVariable UUID id) {
		return recorded(admin, AuditAction.SERVICE_APPROVED, catalog.approve(admin, id));
	}

	@PostMapping("/services/{id}/reject")
	@Requires(Permission.REVIEWS_MANAGE)
	ServiceResponse reject(@AuthenticationPrincipal User admin, @PathVariable UUID id,
			@Valid @RequestBody RejectRequest request) {
		return recorded(admin, AuditAction.SERVICE_REJECTED, catalog.reject(admin, id, request.reason().strip()));
	}

	@PostMapping("/services/{id}/suspend")
	@Requires(Permission.SERVICES_MANAGE)
	ServiceResponse suspend(@AuthenticationPrincipal User admin, @PathVariable UUID id) {
		return recorded(admin, AuditAction.SERVICE_SUSPENDED, catalog.setSuspended(id, true));
	}

	@PostMapping("/services/{id}/resume")
	@Requires(Permission.SERVICES_MANAGE)
	ServiceResponse resume(@AuthenticationPrincipal User admin, @PathVariable UUID id) {
		return recorded(admin, AuditAction.SERVICE_RESUMED, catalog.setSuspended(id, false));
	}

	private ServiceResponse recorded(User admin, AuditAction action, ServiceResponse service) {
		audit.record(admin, action, service.name());
		return service;
	}

}
