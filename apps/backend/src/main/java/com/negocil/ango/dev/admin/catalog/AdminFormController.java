package com.negocil.ango.dev.admin.catalog;

import com.negocil.ango.dev.admin.audit.AuditAction;
import com.negocil.ango.dev.admin.audit.AuditLog;
import com.negocil.ango.dev.admin.config.Requires;
import com.negocil.ango.dev.common.auth.Permission;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.catalog.FormDefinition;
import com.negocil.ango.dev.common.catalog.FormField;
import com.negocil.ango.dev.common.catalog.FormRules;
import com.negocil.ango.dev.common.catalog.FormTemplate;
import com.negocil.ango.dev.common.catalog.FormTemplateRepository;
import com.negocil.ango.dev.common.core.ApiException;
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
@RequestMapping("/api/admin/forms")
public class AdminFormController {

	private final FormTemplateRepository forms;

	private final AuditLog audit;

	public AdminFormController(FormTemplateRepository forms, AuditLog audit) {
		this.forms = forms;
		this.audit = audit;
	}

	public record FormRequest(@NotBlank @Size(max = 120) String name,
			@NotNull @Valid @Size(max = 50) List<@NotNull FormField> fields) {
	}

	@GetMapping
	@Requires({ Permission.FORMS_VIEW, Permission.SERVICES_VIEW })
	List<FormDefinition> list() {
		return forms.findAllByOrderByNameAsc().stream().map(FormTemplate::toDefinition).toList();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	@Requires(Permission.FORMS_MANAGE)
	FormDefinition create(@AuthenticationPrincipal User admin, @Valid @RequestBody FormRequest request) {
		FormRules.checkFields(request.name(), request.fields());
		FormTemplate form = forms.save(new FormTemplate(UUID.randomUUID(), request.name().strip(), request.fields()));
		audit.record(admin, AuditAction.FORM_CREATED, form.getName());
		return form.toDefinition();
	}

	@PutMapping("/{id}")
	@Requires(Permission.FORMS_MANAGE)
	FormDefinition update(@AuthenticationPrincipal User admin, @PathVariable UUID id,
			@Valid @RequestBody FormRequest request) {
		FormRules.checkFields(request.name(), request.fields());
		FormTemplate form = form(id);
		form.update(request.name().strip(), request.fields());
		forms.save(form);
		audit.record(admin, AuditAction.FORM_UPDATED, form.getName());
		return form.toDefinition();
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@Requires(Permission.FORMS_MANAGE)
	void delete(@AuthenticationPrincipal User admin, @PathVariable UUID id) {
		FormTemplate form = form(id);
		forms.delete(form);
		audit.record(admin, AuditAction.FORM_DELETED, form.getName());
	}

	private FormTemplate form(UUID id) {
		return forms.findByUuid(id).orElseThrow(() -> ApiException.notFound("Formulário não encontrado."));
	}

}
