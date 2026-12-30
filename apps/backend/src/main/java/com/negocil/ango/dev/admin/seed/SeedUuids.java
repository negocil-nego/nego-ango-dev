package com.negocil.ango.dev.admin.seed;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Stream;

/** Confirma que nenhum uuid se repete, dentro de um ficheiro de seed ou entre ficheiros. */
final class SeedUuids {

	/** Em que ficheiro cada uuid apareceu primeiro. */
	private final Map<UUID, String> files = new HashMap<>();

	void add(String file, Seed seed) {
		uuids(seed).forEach((uuid) -> {
			String other = files.putIfAbsent(Objects.requireNonNull(uuid, "Falta um uuid."), file);
			if (other != null) {
				throw new IllegalArgumentException("O uuid %s já existe em %s.".formatted(uuid, other));
			}
		});
	}

	private static Stream<UUID> uuids(Seed seed) {
		return Stream.of(seed.users().stream().map(Seed.SeedUser::uuid),
				seed.serviceGroups().stream().map(Seed.SeedGroup::uuid),
				seed.services().stream().map(Seed.SeedService::uuid),
				seed.forms().stream().filter((form) -> form.formKey() == null).map(Seed.SeedForm::uuid),
				seed.inputs().stream().flatMap(SeedUuids::uuids))
			.flatMap((stream) -> stream);
	}

	private static Stream<UUID> uuids(Seed.SeedInput input) {
		Stream<Seed.SeedOption> options = Stream.concat(input.options().stream(),
				input.cases().stream().flatMap((item) -> item.options().stream()));
		return Stream.concat(Stream.of(input.uuid()), options.map(Seed.SeedOption::uuid));
	}

}
