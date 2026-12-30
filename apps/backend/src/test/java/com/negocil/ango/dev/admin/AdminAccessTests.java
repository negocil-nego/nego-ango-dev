package com.negocil.ango.dev.admin;

import static org.assertj.core.api.Assertions.assertThat;

import com.negocil.ango.dev.admin.config.Requires;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpMethod;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;
import tools.jackson.databind.JsonNode;

/** Que rotas abre cada permissão. */
class AdminAccessTests extends RoleTest {

	@Autowired
	@Qualifier("requestMappingHandlerMapping")
	private RequestMappingHandlerMapping mappings;

	@Test
	void everyAdminRouteNamesItsPermission() {
		List<HandlerMethod> routes = mappings.getHandlerMethods()
			.entrySet()
			.stream()
			.filter((entry) -> entry.getKey().getPatternValues().stream().anyMatch((path) -> path.startsWith("/api/admin")))
			.map(Map.Entry::getValue)
			.toList();
		assertThat(routes).hasSizeGreaterThan(30)
			.allSatisfy((route) -> assertThat(route.hasMethodAnnotation(Requires.class)).as(route.toString()).isTrue());
	}

	@Test
	void aRoleOpensOnlyItsOwnMenus() {
		Map<String, String> menus = Map.of("OVERVIEW_VIEW", "overview", "PROJECTS_VIEW", "projects", "USERS_VIEW",
				"users", "ROLES_VIEW", "roles", "DOCUMENTS_VIEW", "contracts", "GROUPS_VIEW", "groups", "FORMS_VIEW",
				"forms", "REVIEWS_VIEW", "reviews", "DELIVERIES_VIEW", "deliveries", "AUDIT_VIEW", "audit");
		menus.forEach((permission, menu) -> {
			String token = tokenWith(role(permission));
			menus.values()
				.forEach((path) -> call(HttpMethod.GET, "/api/admin/" + path, token, null, path.equals(menu) ? 200 : 403));
			call(HttpMethod.GET, "/api/client/projects", token, null, 403);
		});
		call(HttpMethod.GET, "/api/client/projects", tokenWith(role("EDITOR_USE")), null, 200);
	}

	@Test
	void seeingIsNotManagingButManagingIncludesSeeing() {
		Map<String, Object> group = Map.of("name", "Grupo " + UUID.randomUUID(), "position", 91);
		call(HttpMethod.POST, "/api/admin/groups", tokenWith(role("GROUPS_VIEW")), group, 403);

		JsonNode manager = role("GROUPS_MANAGE");
		assertThat(manager.get("permissions").valueStream().map(JsonNode::asString)).containsExactly("GROUPS_VIEW",
				"GROUPS_MANAGE");
		String token = tokenWith(manager);
		JsonNode created = call(HttpMethod.POST, "/api/admin/groups", token, group, 201);
		call(HttpMethod.DELETE, "/api/admin/groups/" + created.get("id").asString(), token, null, 204);
	}

	@Test
	void theOverviewHidesTheListsThatTheRoleCannotOpen() {
		JsonNode overview = call(HttpMethod.GET, "/api/admin/overview", tokenWith(role("OVERVIEW_VIEW", "USERS_VIEW")),
				null, 200);
		assertThat(overview.get("latestUsers").isArray()).isTrue();
		assertThat(overview.get("latestProjects").isNull()).isTrue();
	}

	@Test
	void changingARoleTakesEffectWithoutSigningInAgain() {
		JsonNode role = role("GROUPS_VIEW");
		String token = tokenWith(role);
		call(HttpMethod.GET, "/api/admin/groups", token, null, 200);
		call(HttpMethod.PUT, ROLES + "/" + role.get("id").asString(), adminToken(), body("FORMS_VIEW"), 200);
		call(HttpMethod.GET, "/api/admin/groups", token, null, 403);
		call(HttpMethod.GET, "/api/admin/forms", token, null, 200);
	}

}
