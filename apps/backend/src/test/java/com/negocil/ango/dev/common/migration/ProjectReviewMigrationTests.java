package com.negocil.ango.dev.common.migration;

import static org.assertj.core.api.Assertions.assertThat;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

/** A migração V14: nenhuma aplicação que já funcione a sério pode parar por o projecto ficar à espera de aprovação. */
@Testcontainers
class ProjectReviewMigrationTests {

	@Container
	static final PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:17-alpine");

	private final JdbcClient jdbc = JdbcClient.create(new DriverManagerDataSource(postgres.getJdbcUrl(),
			postgres.getUsername(), postgres.getPassword()));

	@Test
	void onlyProjectsThatWereInTestModeWaitForApproval() {
		migrate("13");
		jdbc.sql("""
				insert into users (uuid, name, username, email, role, created_at)
				select gen_random_uuid(), n, n, n || '@example.com', case n when 'admin' then 'ADMIN' else 'CLIENT' end, now()
				from unnest(array['admin', 'aprovado', 'espera', 'rascunho']) n;
				insert into projects (uuid, owner_id, name, webhook_secret, draft, sdk_id, created_at)
				select gen_random_uuid(), id, username, 's', '{"groups": []}', gen_random_uuid(), now() from users
				where username in ('admin', 'aprovado', 'espera', 'rascunho');
				insert into flow_versions (uuid, project_id, number, graph, content, published_at)
				select gen_random_uuid(), id, 1, '{"groups": []}', '{"groups": []}', now() from projects where name <> 'rascunho';
				insert into service_groups (uuid, name) values (gen_random_uuid(), 'Grupo de teste');
				insert into services (uuid, group_id, created_at)
				select gen_random_uuid(), id, now() from service_groups where name = 'Grupo de teste';
				insert into documents (uuid, owner_id, code, storage_key, name, content_type, size, created_at)
				select gen_random_uuid(), id, 'c', 'k', 'n', 't', 1, now() from users where username = 'aprovado';
				insert into service_contracts (uuid, owner_id, service_id, document_id, status, revision, submitted_at, created_at)
				select gen_random_uuid(), d.owner_id, s.id, d.id, 'APPROVED', 1, now(), now()
				from documents d cross join (select max(id) as id from services) s;
				""").update();

		migrate("14");

		assertThat(status("admin")).isEqualTo("APPROVED");
		assertThat(status("aprovado")).isEqualTo("APPROVED");
		assertThat(status("espera")).isEqualTo("IN_REVIEW");
		assertThat(status("rascunho")).isEqualTo("DRAFT");
	}

	private String status(String project) {
		return jdbc.sql("select review_status from projects where name = ?").param(project).query(String.class).single();
	}

	private static void migrate(String target) {
		Flyway.configure()
			.dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
			.target(target)
			.load()
			.migrate();
	}

}
