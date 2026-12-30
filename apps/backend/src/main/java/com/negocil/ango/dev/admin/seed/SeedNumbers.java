package com.negocil.ango.dev.admin.seed;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import tools.jackson.databind.JsonNode;

/** Numera os elementos de uma lista do seed e recusa números repetidos. */
final class SeedNumbers {

	private SeedNumbers() {
	}

	static <T> Map<Integer, T> number(List<T> items, Function<T, JsonNode> idOf) {
		Map<Integer, T> numbered = new LinkedHashMap<>();
		int next = 1;
		for (T item : items) {
			int id = Seed.resolveId(idOf.apply(item), next);
			if (numbered.put(id, item) != null) {
				throw new IllegalArgumentException("O id %d está repetido.".formatted(id));
			}
			next = Math.max(next, id + 1);
		}
		return numbered;
	}

	/** O elemento com esse número, ou um erro que diz o que falta. */
	static <T> T find(Map<Integer, T> numbered, int id, String property) {
		T item = numbered.get(id);
		if (item == null) {
			throw new IllegalArgumentException("O %s %d não existe.".formatted(property, id));
		}
		return item;
	}

}
