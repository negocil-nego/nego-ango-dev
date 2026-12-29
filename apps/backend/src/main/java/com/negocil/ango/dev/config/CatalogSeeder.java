package com.negocil.ango.dev.config;

import com.negocil.ango.dev.catalog.FormDefinition;
import com.negocil.ango.dev.catalog.FormField;
import com.negocil.ango.dev.catalog.FormTemplate;
import com.negocil.ango.dev.catalog.FormTemplateRepository;
import com.negocil.ango.dev.catalog.PlatformCatalog;
import com.negocil.ango.dev.catalog.ServiceGroup;
import com.negocil.ango.dev.catalog.ServiceGroupRepository;
import com.negocil.ango.dev.catalog.ServiceRequest;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Cria os grupos, os formulários e os serviços do nego-seed.json. */
@Component
class CatalogSeeder {

	private final ServiceGroupRepository groups;

	private final FormTemplateRepository forms;

	private final PlatformCatalog catalog;

	CatalogSeeder(ServiceGroupRepository groups, FormTemplateRepository forms, PlatformCatalog catalog) {
		this.groups = groups;
		this.forms = forms;
		this.catalog = catalog;
	}

	void create(Seed seed) {
		Map<Integer, UUID> groupIds = createGroups(seed);
		Map<Integer, FormDefinition> definitions = createForms(seed);
		for (Seed.SeedService service : seed.services()) {
			catalog.create(service.uuid(), new ServiceRequest(groupIds.get(service.groupId()), service.name(),
					service.logo(), service.formIds().stream().map(definitions::get).toList()));
		}
	}

	private Map<Integer, UUID> createGroups(Seed seed) {
		Map<Integer, UUID> groupIds = new HashMap<>();
		int nextId = 1;
		for (Seed.SeedGroup group : seed.serviceGroups()) {
			int id = Seed.resolveId(group.id(), nextId);
			nextId = Math.max(nextId, id + 1);
			groups.save(new ServiceGroup(group.uuid(), group.name(), id));
			groupIds.put(id, group.uuid());
		}
		return groupIds;
	}

	private Map<Integer, FormDefinition> createForms(Seed seed) {
		Map<Integer, FormDefinition> definitions = new HashMap<>();
		int nextId = 1;
		for (Seed.SeedForm form : seed.forms()) {
			int id = Seed.resolveId(form.id(), nextId);
			nextId = Math.max(nextId, id + 1);
			List<FormField> fields = seed.inputs()
				.stream()
				.filter((input) -> input.formId() == id)
				.sorted(Comparator.comparingInt(Seed.SeedInput::order))
				.map((input) -> new FormField(input.uuid().toString(), input.name(), input.key(), input.type(),
						input.required(), input.value(), input.helpText(), List.of()))
				.toList();
			definitions.put(id, forms.save(new FormTemplate(form.uuid(), form.name(), fields)).toDefinition());
		}
		return definitions;
	}

}
