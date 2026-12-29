package com.negocil.ango.dev.config;

import com.negocil.ango.dev.auth.Role;
import com.negocil.ango.dev.auth.User;
import com.negocil.ango.dev.auth.UserRepository;
import java.io.IOException;
import java.io.InputStream;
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

	private final CatalogSeeder catalog;

	private final PasswordEncoder passwordEncoder;

	private final JsonMapper jsonMapper;

	public SeedLoader(AngoProperties properties, UserRepository users, CatalogSeeder catalog,
			PasswordEncoder passwordEncoder, JsonMapper jsonMapper) {
		this.properties = properties;
		this.users = users;
		this.catalog = catalog;
		this.passwordEncoder = passwordEncoder;
		this.jsonMapper = jsonMapper;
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
		createAdmins(seed);
		catalog.create(seed);
		log.info("Dados iniciais carregados: {} grupos, {} serviços e {} formulários.", seed.serviceGroups().size(),
				seed.services().size(), seed.forms().size());
	}

	private void createAdmins(Seed seed) {
		String password = properties.seed().adminPassword();
		String hash = password.isBlank() ? null : passwordEncoder.encode(password);
		for (Seed.SeedUser user : seed.users()) {
			users.save(new User(user.uuid(), user.name(), user.username(), user.email(), user.phone(), hash,
					Role.ADMIN));
		}
		if (hash == null) {
			log.warn("O administrador foi criado sem senha e não pode entrar. Defina ANGO_ADMIN_PASSWORD antes do primeiro arranque.");
		}
	}

}
