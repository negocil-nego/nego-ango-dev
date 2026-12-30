package com.negocil.ango.dev.admin.seed;

import com.negocil.ango.dev.admin.catalog.PlatformCatalog;
import com.negocil.ango.dev.common.catalog.FormDefinition;
import com.negocil.ango.dev.common.catalog.FormTemplate;
import com.negocil.ango.dev.common.catalog.FormTemplateRepository;
import com.negocil.ango.dev.common.catalog.ServiceGroup;
import com.negocil.ango.dev.common.catalog.ServiceGroupRepository;
import com.negocil.ango.dev.common.catalog.ServiceRequest;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/** Cria os grupos, os formulários e os serviços dos ficheiros de seed. */
@Component
class CatalogSeeder {

	private static final Logger log = LoggerFactory.getLogger(CatalogSeeder.class);

	private final ServiceGroupRepository groups;

	private final FormTemplateRepository forms;

	private final PlatformCatalog catalog;

	CatalogSeeder(ServiceGroupRepository groups, FormTemplateRepository forms, PlatformCatalog catalog) {
		this.groups = groups;
		this.forms = forms;
		this.catalog = catalog;
	}

	void createGroups(Map<Integer, Seed.SeedGroup> seedGroups) {
		seedGroups.forEach((position, group) -> groups.save(new ServiceGroup(group.uuid(), group.name(), position)));
	}

	/** Cria os serviços que ainda não existem. Os que já existem ficam como estão, mesmo que tenham sido alterados. */
	int createMissing(Seed seed, Map<Integer, Seed.SeedGroup> seedGroups) {
		Map<Integer, FormDefinition> definitions = SeedForms.read(seed);
		int created = 0;
		for (Seed.SeedService service : seed.services()) {
			UUID groupId = seedGroups.get(service.groupId()).uuid();
			if (catalog.exists(service.uuid())) {
				continue;
			}
			if (groups.findByUuid(groupId).isEmpty()) {
				log.warn("O serviço {} não foi criado, porque o seu grupo foi eliminado.", service.name());
				continue;
			}
			service.formIds().forEach((id) -> saveTemplate(definitions.get(id)));
			create(service, groupId, definitions);
			created++;
		}
		return created;
	}

	private void create(Seed.SeedService service, UUID groupId, Map<Integer, FormDefinition> definitions) {
		catalog.create(service.uuid(), new ServiceRequest(groupId, service.name(), service.logo(), service.value(),
				service.formIds().stream().map(definitions::get).toList()));
		if (Boolean.FALSE.equals(service.active())) {
			catalog.setSuspended(service.uuid(), true);
		}
	}

	private void saveTemplate(FormDefinition form) {
		UUID id = UUID.fromString(form.id());
		if (forms.findByUuid(id).isEmpty()) {
			forms.save(new FormTemplate(id, form.name(), form.fields()));
		}
	}

}
