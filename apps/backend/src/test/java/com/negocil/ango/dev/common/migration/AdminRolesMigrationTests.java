package com.negocil.ango.dev.common.migration;

import static org.assertj.core.api.Assertions.assertThat;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

/** A migração V15: os administradores que já existem ficam com acesso total, mesmo os desactivados. */
@Testcontainers
class AdminRolesMigrationTests {

	@Container
	static final PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:17-alpine");

	private final JdbcClient jdbc = JdbcClient.create(new DriverManagerDataSource(postgres.getJdbcUrl(),
			postgres.getUsername(), postgres.getPassword()));

	@Test
	void existingAdministratorsKeepFullAccess() {
		migrate("14");
		jdbc.sql("""
				insert into users (uuid, name, username, email, role, active, created_at)
				select gen_random_uuid(), n, n, n || '@example.com', case n when 'cliente' then 'CLIENT' else 'ADMIN' end,
				       n <> 'parado', now()
				from unnest(array['dono', 'parado', 'cliente']) n
				""").update();

		migrate("15");

		assertThat(jdbc.sql("""
				select u.username from users u join admin_roles r on r.id = u.admin_role_id
				where r.full_access order by u.username
				""").query(String.class).list()).containsExactly("dono", "parado");
	}

	private static void migrate(String target) {
		Flyway.configure()
			.dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
			.target(target)
			.load()
			.migrate();
	}

}
