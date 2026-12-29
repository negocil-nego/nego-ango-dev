package com.negocil.ango.dev.config;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.negocil.ango.dev.catalog.FieldType;
import java.util.List;
import java.util.UUID;
import tools.jackson.databind.JsonNode;

/** A forma dos ficheiros em db/seed. Os números (id, formId) só valem dentro do próprio ficheiro. */
record Seed(List<SeedUser> users, List<SeedGroup> serviceGroups, List<SeedService> services, List<SeedForm> forms,
		@JsonProperty("forms-input") List<SeedInput> inputs) {

	Seed {
		users = orEmpty(users);
		serviceGroups = orEmpty(serviceGroups);
		services = orEmpty(services);
		forms = orEmpty(forms);
		inputs = orEmpty(inputs);
	}

	record SeedUser(UUID uuid, String name, String username, String email, String phone) {
	}

	record SeedGroup(JsonNode id, UUID uuid, String name) {
	}

	/** O groupId é o número do grupo no nego-seed.json. */
	record SeedService(UUID uuid, String name, String logo, String value, @JsonProperty("is_active") Boolean active,
			int groupId, List<Integer> formIds) {

		SeedService {
			formIds = orEmpty(formIds);
		}

	}

	record SeedForm(JsonNode id, UUID uuid, String name) {
	}

	record SeedInput(UUID uuid, int formId, String name, String key, int order, String value, FieldType type,
			boolean required, String helpText, UUID dependenceFormId, List<SeedOption> options,
			@JsonProperty("switch") List<SeedCase> cases) {

		SeedInput {
			options = orEmpty(options);
			cases = orEmpty(cases);
		}

	}

	record SeedOption(UUID uuid, String name, String value) {
	}

	record SeedCase(UUID optionId, List<SeedOption> options) {

		SeedCase {
			options = orEmpty(options);
		}

	}

	private static <T> List<T> orEmpty(List<T> list) {
		return (list != null) ? list : List.of();
	}

	/** Um id pode ser um número ou "auto", que usa o número seguinte. */
	static int resolveId(JsonNode id, int fallback) {
		if (id == null || id.isNull()) {
			return fallback;
		}
		if (id.isNumber()) {
			return id.asInt();
		}
		if (id.isString() && "auto".equalsIgnoreCase(id.asString())) {
			return fallback;
		}
		throw new IllegalArgumentException("Identificador de seed inválido: " + id);
	}

}
