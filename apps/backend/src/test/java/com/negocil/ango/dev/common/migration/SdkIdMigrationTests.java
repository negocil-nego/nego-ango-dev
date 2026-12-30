package com.negocil.ango.dev.common.migration;

import static org.assertj.core.api.Assertions.assertThat;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

/** A migração V8 numa base de dados com projectos: as aplicações já instaladas têm de continuar a entrar. */
@Testcontainers
class SdkIdMigrationTests {

	@Container
	static final PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:17-alpine");

	private final JdbcClient jdbc = JdbcClient.create(new DriverManagerDataSource(postgres.getJdbcUrl(),
			postgres.getUsername(), postgres.getPassword()));

	@Test
	void existingProjectsKeepTheirId() {
		migrate("7");
		jdbc.sql("""
				insert into users (uuid, name, username, email, role, created_at)
				values (gen_random_uuid(), 'Ana', 'ana', 'ana@example.com', 'CLIENT', now());
				insert into projects (uuid, owner_id, name, webhook_secret, draft, created_at)
				select gen_random_uuid(), id, 'Loja', 's', '{"groups": []}', now() from users;
				""").update();

		migrate("8");

		assertThat(jdbc.sql("select sdk_id = uuid and sdk_id_disabled_at is null from projects")
			.query(Boolean.class)
			.single()).isTrue();
	}

	private static void migrate(String target) {
		Flyway.configure()
			.dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
			.target(target)
			.load()
			.migrate();
	}

}
