package com.negocil.ango.dev.client.catalog;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.catalog.FormDefinition;
import com.negocil.ango.dev.common.catalog.FormTemplate;
import com.negocil.ango.dev.common.catalog.FormTemplateRepository;
import com.negocil.ango.dev.common.catalog.GroupResponse;
import com.negocil.ango.dev.common.catalog.ServiceGroupRepository;
import com.negocil.ango.dev.common.catalog.ServiceRequest;
import com.negocil.ango.dev.common.catalog.ServiceResponse;
import jakarta.validation.Valid;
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
@RequestMapping("/api/client")
public class ClientCatalogController {

	private final CatalogManager catalog;

	private final ServiceGroupRepository groups;

	private final FormTemplateRepository forms;

	public ClientCatalogController(CatalogManager catalog, ServiceGroupRepository groups,
			FormTemplateRepository forms) {
		this.catalog = catalog;
		this.groups = groups;
		this.forms = forms;
	}

	public record Catalog(List<GroupResponse> groups, List<ServiceResponse> services, List<ServiceResponse> ownServices,
			List<FormDefinition> forms) {
	}

	/** Tudo o que o editor precisa para mostrar a paleta. */
	@GetMapping("/catalog")
	Catalog catalog(@AuthenticationPrincipal User user) {
		return new Catalog(groups.findAllByOrderByPositionAscNameAsc().stream().map(GroupResponse::of).toList(),
				catalog.available(), catalog.ownedBy(user),
				forms.findAllByOrderByNameAsc().stream().map(FormTemplate::toDefinition).toList());
	}

	@GetMapping("/services")
	List<ServiceResponse> list(@AuthenticationPrincipal User user) {
		return catalog.ownedBy(user);
	}

	@PostMapping("/services")
	@ResponseStatus(HttpStatus.CREATED)
	ServiceResponse create(@AuthenticationPrincipal User user, @Valid @RequestBody ServiceRequest request) {
		return catalog.create(user, request);
	}

	@PutMapping("/services/{id}")
	ServiceResponse update(@AuthenticationPrincipal User user, @PathVariable UUID id,
			@Valid @RequestBody ServiceRequest request) {
		return catalog.update(user, id, request);
	}

	@PostMapping("/services/{id}/submit")
	ServiceResponse submit(@AuthenticationPrincipal User user, @PathVariable UUID id) {
		return catalog.submit(user, id);
	}

	@DeleteMapping("/services/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void delete(@AuthenticationPrincipal User user, @PathVariable UUID id) {
		catalog.delete(user, id);
	}

}
