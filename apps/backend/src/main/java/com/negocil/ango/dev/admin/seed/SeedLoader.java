package com.negocil.ango.dev.admin.seed;

import com.negocil.ango.dev.common.auth.Role;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.auth.UserRepository;
import com.negocil.ango.dev.common.config.AngoProperties;
import java.io.IOException;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Carrega os ficheiros de db/seed ao arrancar. O nego-seed.json só entra com a base de dados vazia. Os serviços
 * das categorias entram sempre que ainda não existam.
 */
@Component
public class SeedLoader implements ApplicationRunner {

	private static final Logger log = LoggerFactory.getLogger(SeedLoader.class);

	private final AngoProperties properties;

	private final UserRepository users;

	private final CatalogSeeder catalog;

	private final PasswordEncoder passwordEncoder;

	private final SeedFiles files;

	public SeedLoader(AngoProperties properties, UserRepository users, CatalogSeeder catalog,
			PasswordEncoder passwordEncoder, SeedFiles files) {
		this.properties = properties;
		this.users = users;
		this.catalog = catalog;
		this.passwordEncoder = passwordEncoder;
		this.files = files;
	}

	@Override
	@Transactional
	public void run(ApplicationArguments args) throws IOException {
		if (!properties.seed().enabled()) {
			return;
		}
		SeedFiles.Contents contents = files.read();
		Map<Integer, Seed.SeedGroup> groups = SeedFiles.groups(contents.base());
		int created = 0;
		if (users.count() == 0) {
			createAdmins(contents.base());
			catalog.createGroups(groups);
			created += catalog.createMissing(contents.base(), groups);
		}
		for (Seed category : contents.categories()) {
			created += catalog.createMissing(category, groups);
		}
		if (created > 0) {
			log.info("Dados iniciais carregados: {} serviços novos.", created);
		}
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
