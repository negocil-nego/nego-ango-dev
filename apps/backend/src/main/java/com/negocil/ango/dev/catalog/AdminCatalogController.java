package com.negocil.ango.dev.catalog;

import com.negocil.ango.dev.audit.AuditAction;
import com.negocil.ango.dev.audit.AuditLog;
import com.negocil.ango.dev.auth.User;
import com.negocil.ango.dev.common.ApiException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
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
public class AdminCatalogController {

	private final CatalogManager catalog;

	private final ServiceGroupRepository groups;

	private final CatalogServiceRepository services;

	private final FormTemplateRepository forms;

	private final AuditLog audit;

	public AdminCatalogController(CatalogManager catalog, ServiceGroupRepository groups,
			CatalogServiceRepository services, FormTemplateRepository forms, AuditLog audit) {
		this.audit = audit;
		this.catalog = catalog;
		this.groups = groups;
		this.services = services;
		this.forms = forms;
	}

	public record GroupRequest(@NotBlank @Size(max = 120) String name, int position) {
	}

	public record FormRequest(@NotBlank @Size(max = 120) String name,
			@NotNull @Valid @Size(max = 50) List<@NotNull FormField> fields) {
	}

	public record RejectRequest(@NotBlank @Size(max = 500) String reason) {
	}

	@GetMapping("/groups")
	List<GroupResponse> groups() {
		return groups.findAllByOrderByPositionAscNameAsc().stream().map(GroupResponse::of).toList();
	}

	@PostMapping("/groups")
	@ResponseStatus(HttpStatus.CREATED)
	GroupResponse createGroup(@AuthenticationPrincipal User admin, @Valid @RequestBody GroupRequest request) {
		String name = request.name().strip();
		if (groups.existsByNameIgnoreCase(name)) {
			throw ApiException.conflict("Já existe um grupo com este nome.");
		}
		ServiceGroup group = groups.save(new ServiceGroup(UUID.randomUUID(), name, request.position()));
		audit.record(admin, AuditAction.GROUP_CREATED, group.getName());
		return GroupResponse.of(group);
	}

	@PutMapping("/groups/{id}")
	GroupResponse updateGroup(@AuthenticationPrincipal User admin, @PathVariable UUID id, @Valid @RequestBody GroupRequest request) {
		ServiceGroup group = group(id);
		group.update(request.name().strip(), request.position());
		groups.save(group);
		audit.record(admin, AuditAction.GROUP_UPDATED, group.getName());
		return GroupResponse.of(group);
	}

	@DeleteMapping("/groups/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void deleteGroup(@AuthenticationPrincipal User admin, @PathVariable UUID id) {
		ServiceGroup group = group(id);
		if (services.existsByGroup(group)) {
			throw ApiException.conflict("O grupo ainda tem serviços.");
		}
		groups.delete(group);
		audit.record(admin, AuditAction.GROUP_DELETED, group.getName());
	}

	@GetMapping("/forms")
	List<FormDefinition> forms() {
		return forms.findAllByOrderByNameAsc().stream().map(FormTemplate::toDefinition).toList();
	}

	@PostMapping("/forms")
	@ResponseStatus(HttpStatus.CREATED)
	FormDefinition createForm(@AuthenticationPrincipal User admin, @Valid @RequestBody FormRequest request) {
		FormRules.checkFields(request.name(), request.fields());
		FormTemplate form = forms.save(new FormTemplate(UUID.randomUUID(), request.name().strip(), request.fields()));
		audit.record(admin, AuditAction.FORM_CREATED, form.getName());
		return form.toDefinition();
	}

	@PutMapping("/forms/{id}")
	FormDefinition updateForm(@AuthenticationPrincipal User admin, @PathVariable UUID id,
			@Valid @RequestBody FormRequest request) {
		FormRules.checkFields(request.name(), request.fields());
		FormTemplate form = form(id);
		form.update(request.name().strip(), request.fields());
		forms.save(form);
		audit.record(admin, AuditAction.FORM_UPDATED, form.getName());
		return form.toDefinition();
	}

	@DeleteMapping("/forms/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void deleteForm(@AuthenticationPrincipal User admin, @PathVariable UUID id) {
		FormTemplate form = form(id);
		forms.delete(form);
		audit.record(admin, AuditAction.FORM_DELETED, form.getName());
	}

	@GetMapping("/services")
	List<ServiceResponse> services() {
		return catalog.all();
	}

	@PostMapping("/services")
	@ResponseStatus(HttpStatus.CREATED)
	ServiceResponse createService(@AuthenticationPrincipal User admin, @Valid @RequestBody ServiceRequest request) {
		return recorded(admin, AuditAction.SERVICE_CREATED, catalog.createPlatformService(UUID.randomUUID(), request));
	}

	@PutMapping("/services/{id}")
	ServiceResponse updateService(@AuthenticationPrincipal User admin, @PathVariable UUID id,
			@Valid @RequestBody ServiceRequest request) {
		return recorded(admin, AuditAction.SERVICE_UPDATED, catalog.updatePlatformService(id, request));
	}

	@GetMapping("/reviews")
	List<ServiceResponse> reviews() {
		return catalog.inReview();
	}

	@PostMapping("/services/{id}/approve")
	ServiceResponse approve(@AuthenticationPrincipal User admin, @PathVariable UUID id) {
		return recorded(admin, AuditAction.SERVICE_APPROVED, catalog.approve(admin, id));
	}

	@PostMapping("/services/{id}/reject")
	ServiceResponse reject(@AuthenticationPrincipal User admin, @PathVariable UUID id,
			@Valid @RequestBody RejectRequest request) {
		return recorded(admin, AuditAction.SERVICE_REJECTED, catalog.reject(admin, id, request.reason().strip()));
	}

	@PostMapping("/services/{id}/suspend")
	ServiceResponse suspend(@AuthenticationPrincipal User admin, @PathVariable UUID id) {
		return recorded(admin, AuditAction.SERVICE_SUSPENDED, catalog.setSuspended(id, true));
	}

	@PostMapping("/services/{id}/resume")
	ServiceResponse resume(@AuthenticationPrincipal User admin, @PathVariable UUID id) {
		return recorded(admin, AuditAction.SERVICE_RESUMED, catalog.setSuspended(id, false));
	}

	private ServiceResponse recorded(User admin, AuditAction action, ServiceResponse service) {
		audit.record(admin, action, service.name());
		return service;
	}

	private ServiceGroup group(UUID id) {
		return groups.findByUuid(id).orElseThrow(() -> ApiException.notFound("Grupo não encontrado."));
	}

	private FormTemplate form(UUID id) {
		return forms.findByUuid(id).orElseThrow(() -> ApiException.notFound("Formulário não encontrado."));
	}

}
