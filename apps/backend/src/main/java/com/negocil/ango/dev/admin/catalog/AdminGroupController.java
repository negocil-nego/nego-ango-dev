package com.negocil.ango.dev.admin.catalog;

import com.negocil.ango.dev.admin.audit.AuditAction;
import com.negocil.ango.dev.admin.audit.AuditLog;
import com.negocil.ango.dev.admin.config.Requires;
import com.negocil.ango.dev.common.auth.Permission;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.catalog.CatalogServiceRepository;
import com.negocil.ango.dev.common.catalog.GroupResponse;
import com.negocil.ango.dev.common.catalog.ServiceGroup;
import com.negocil.ango.dev.common.catalog.ServiceGroupRepository;
import com.negocil.ango.dev.common.core.ApiException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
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
@RequestMapping("/api/admin/groups")
public class AdminGroupController {

	private final ServiceGroupRepository groups;

	private final CatalogServiceRepository services;

	private final AuditLog audit;

	public AdminGroupController(ServiceGroupRepository groups, CatalogServiceRepository services,
			AuditLog audit) {
		this.groups = groups;
		this.services = services;
		this.audit = audit;
	}

	public record GroupRequest(@NotBlank @Size(max = 120) String name, int position) {
	}

	@GetMapping
	@Requires({ Permission.GROUPS_VIEW, Permission.SERVICES_VIEW })
	List<GroupResponse> list() {
		return groups.findAllByOrderByPositionAscNameAsc().stream().map(GroupResponse::of).toList();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	@Requires(Permission.GROUPS_MANAGE)
	GroupResponse create(@AuthenticationPrincipal User admin, @Valid @RequestBody GroupRequest request) {
		String name = request.name().strip();
		if (groups.existsByNameIgnoreCase(name)) {
			throw ApiException.conflict("Já existe um grupo com este nome.");
		}
		ServiceGroup group = groups.save(new ServiceGroup(UUID.randomUUID(), name, request.position()));
		audit.record(admin, AuditAction.GROUP_CREATED, group.getName());
		return GroupResponse.of(group);
	}

	@PutMapping("/{id}")
	@Requires(Permission.GROUPS_MANAGE)
	GroupResponse update(@AuthenticationPrincipal User admin, @PathVariable UUID id,
			@Valid @RequestBody GroupRequest request) {
		ServiceGroup group = group(id);
		group.update(request.name().strip(), request.position());
		groups.save(group);
		audit.record(admin, AuditAction.GROUP_UPDATED, group.getName());
		return GroupResponse.of(group);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@Requires(Permission.GROUPS_MANAGE)
	void delete(@AuthenticationPrincipal User admin, @PathVariable UUID id) {
		ServiceGroup group = group(id);
		if (services.existsByGroup(group)) {
			throw ApiException.conflict("O grupo ainda tem serviços.");
		}
		groups.delete(group);
		audit.record(admin, AuditAction.GROUP_DELETED, group.getName());
	}

	private ServiceGroup group(UUID id) {
		return groups.findByUuid(id).orElseThrow(() -> ApiException.notFound("Grupo não encontrado."));
	}

}
