package com.negocil.ango.dev.config;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.negocil.ango.dev.auth.Role;
import com.negocil.ango.dev.auth.User;
import com.negocil.ango.dev.auth.UserRepository;
import com.negocil.ango.dev.catalog.CatalogManager;
import com.negocil.ango.dev.catalog.FieldType;
import com.negocil.ango.dev.catalog.FormDefinition;
import com.negocil.ango.dev.catalog.FormField;
import com.negocil.ango.dev.catalog.FormTemplate;
import com.negocil.ango.dev.catalog.FormTemplateRepository;
import com.negocil.ango.dev.catalog.ServiceGroup;
import com.negocil.ango.dev.catalog.ServiceGroupRepository;
import com.negocil.ango.dev.catalog.ServiceRequest;
import java.io.IOException;
import java.io.InputStream;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

/** Carrega o nego-seed.json na primeira vez que o backend arranca com a base de dados vazia. */
@Component
public class SeedLoader implements ApplicationRunner {

	private static final Logger log = LoggerFactory.getLogger(SeedLoader.class);

	private final AngoProperties properties;

	private final UserRepository users;

	private final ServiceGroupRepository groups;

	private final FormTemplateRepository forms;

	private final CatalogManager catalog;

	private final PasswordEncoder passwordEncoder;

	private final JsonMapper jsonMapper;

	public SeedLoader(AngoProperties properties, UserRepository users, ServiceGroupRepository groups,
			FormTemplateRepository forms, CatalogManager catalog, PasswordEncoder passwordEncoder,
			JsonMapper jsonMapper) {
		this.properties = properties;
		this.users = users;
		this.groups = groups;
		this.forms = forms;
		this.catalog = catalog;
		this.passwordEncoder = passwordEncoder;
		this.jsonMapper = jsonMapper;
	}

	record Seed(List<SeedUser> users, List<SeedGroup> serviceGroups, List<SeedService> services, List<SeedForm> forms,
			@JsonProperty("forms-input") List<SeedInput> inputs) {
	}

	record SeedUser(UUID uuid, String name, String username, String email, String phone) {
	}

	record SeedGroup(int id, UUID uuid, String name) {
	}

	record SeedService(UUID uuid, String name, String logo, int groupId, List<Integer> formIds) {
	}

	record SeedForm(int id, UUID uuid, String name) {
	}

	record SeedInput(UUID uuid, int formId, String name, String key, int order, String value, FieldType type,
			boolean required, String helpText) {
	}

	@Override
	@Transactional
	public void run(ApplicationArguments args) throws IOException {
		if (!properties.seed().enabled() || users.count() > 0) {
			return;
		}
		Seed seed;
		try (InputStream input = new ClassPathResource("db/seed/nego-seed.json").getInputStream()) {
			seed = jsonMapper.readValue(input, Seed.class);
		}
		String password = properties.seed().adminPassword();
		String hash = password.isBlank() ? null : passwordEncoder.encode(password);
		for (SeedUser user : seed.users()) {
			users.save(new User(user.uuid(), user.name(), user.username(), user.email(), user.phone(), hash,
					Role.ADMIN));
		}
		if (hash == null) {
			log.warn("O administrador foi criado sem senha e não pode entrar. Defina ANGO_ADMIN_PASSWORD antes do primeiro arranque.");
		}

		Map<Integer, UUID> groupIds = new HashMap<>();
		for (SeedGroup group : seed.serviceGroups()) {
			groups.save(new ServiceGroup(group.uuid(), group.name(), group.id()));
			groupIds.put(group.id(), group.uuid());
		}
		Map<Integer, FormDefinition> definitions = new HashMap<>();
		for (SeedForm form : seed.forms()) {
			List<FormField> fields = seed.inputs()
				.stream()
				.filter((input) -> input.formId() == form.id())
				.sorted(Comparator.comparingInt(SeedInput::order))
				.map((input) -> new FormField(input.uuid().toString(), input.name(), input.key(), input.type(),
						input.required(), input.value(), input.helpText(), List.of()))
				.toList();
			definitions.put(form.id(),
					forms.save(new FormTemplate(form.uuid(), form.name(), fields)).toDefinition());
		}
		for (SeedService service : seed.services()) {
			catalog.createPlatformService(service.uuid(), new ServiceRequest(groupIds.get(service.groupId()), service.name(),
					service.logo(), service.formIds().stream().map(definitions::get).toList()));
		}
		log.info("Dados iniciais carregados: {} grupos, {} serviços e {} formulários.", seed.serviceGroups().size(),
				seed.services().size(), seed.forms().size());
	}

}
