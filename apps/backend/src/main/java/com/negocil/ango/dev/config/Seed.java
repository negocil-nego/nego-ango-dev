package com.negocil.ango.dev.config;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.negocil.ango.dev.catalog.FieldType;
import java.util.List;
import java.util.UUID;
import tools.jackson.databind.JsonNode;

/** A forma do nego-seed.json. */
record Seed(List<SeedUser> users, List<SeedGroup> serviceGroups, List<SeedService> services, List<SeedForm> forms,
		@JsonProperty("forms-input") List<SeedInput> inputs) {

	record SeedUser(UUID uuid, String name, String username, String email, String phone) {
	}

	record SeedGroup(JsonNode id, UUID uuid, String name) {
	}

	record SeedService(UUID uuid, String name, String logo, int groupId, List<Integer> formIds) {
	}

	record SeedForm(JsonNode id, UUID uuid, String name) {
	}

	record SeedInput(UUID uuid, int formId, String name, String key, int order, String value, FieldType type,
			boolean required, String helpText) {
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
