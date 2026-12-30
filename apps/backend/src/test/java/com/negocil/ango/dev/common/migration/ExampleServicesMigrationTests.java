package com.negocil.ango.dev.common.migration;

import static org.assertj.core.api.Assertions.assertThat;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

/** A migração V7 numa base de dados que já tinha os serviços de exemplo em uso. */
@Testcontainers
class ExampleServicesMigrationTests {

	private static final String ANDE = "8d3bef19-3773-4d9b-8852-0221f41edcc2";

	private static final String ZAP = "01a2c155-4c56-7bdd-b7b3-eeb23e7a9492";

	@Container
	static final PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:17-alpine");

	private final JdbcClient jdbc = JdbcClient
		.create(new org.springframework.jdbc.datasource.DriverManagerDataSource(postgres.getJdbcUrl(),
				postgres.getUsername(), postgres.getPassword()));

	@Test
	void removesTheExamplesAndCleansTheDrafts() {
		migrate("6");
		jdbc.sql("""
				insert into users (uuid, name, username, email, role, created_at)
				values (gen_random_uuid(), 'Ana', 'ana', 'ana@example.com', 'CLIENT', now());
				insert into service_groups (uuid, name) values (gen_random_uuid(), 'TV');
				""").update();
		insertService(ANDE);
		insertService(ZAP);
		insertProject("misturado", "[%s, %s]".formatted(group("a", ANDE, ZAP), group("b", ANDE)));
		insertProject("intacto", "[%s, {\"id\": \"vazio\", \"services\": []}]".formatted(group("a", ZAP)));

		migrate("7");

		assertThat(jdbc.sql("select uuid::text from services").query(String.class).list()).containsExactly(ZAP);
		assertThat(jdbc.sql("select count(*) from service_versions").query(Integer.class).single()).isEqualTo(1);
		assertThat(draft("misturado")).isEqualTo("1 a:" + ZAP);
		assertThat(draft("intacto")).isEqualTo("0 a:" + ZAP + " vazio:");
	}

	private static void migrate(String target) {
		Flyway.configure()
			.dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
			.target(target)
			.load()
			.migrate();
	}

	private void insertService(String id) {
		jdbc.sql("insert into services (uuid, group_id, created_at) values (?::uuid, 1, now())").param(id).update();
		jdbc.sql("""
				insert into service_versions (uuid, service_id, number, status, name, forms)
				select gen_random_uuid(), id, 1, 'APPROVED', 'Serviço', '[]' from services where uuid = ?::uuid
				""").param(id).update();
		jdbc.sql("""
				update services set approved_version_id = (select id from service_versions where service_id = services.id)
				where uuid = ?::uuid
				""").param(id).update();
	}

	private void insertProject(String name, String groups) {
		jdbc.sql("""
				insert into projects (uuid, owner_id, name, webhook_secret, draft, created_at)
				values (gen_random_uuid(), 1, ?, 'x', ?::jsonb, now())
				""").param(name).param("{\"groups\": " + groups + "}").update();
	}

	private static String group(String id, String... services) {
		return "{\"id\": \"%s\", \"services\": [{\"serviceId\": \"%s\"}]}".formatted(id,
				String.join("\"}, {\"serviceId\": \"", services));
	}

	/** A revisão e, para cada grupo, os seus serviços. */
	private String draft(String name) {
		return jdbc.sql("""
				select draft_revision || ' ' || (
				    select string_agg((g ->> 'id') || ':' || coalesce(g -> 'services' -> 0 ->> 'serviceId', '')
				        || coalesce(g -> 'services' -> 1 ->> 'serviceId', ''), ' ')
				    from jsonb_array_elements(draft -> 'groups') g)
				from projects where name = ?
				""").param(name).query(String.class).single();
	}

}
