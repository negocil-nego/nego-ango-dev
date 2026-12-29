package com.negocil.ango.dev.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

/** Lê os ficheiros verdadeiros de db/seed: um uuid repetido ou uma referência errada faz falhar este teste. */
class SeedFilesTests {

	private final JsonMapper mapper = JsonMapper.builder().build();

	@Test
	void readsEveryFileWithoutRepeatedIds() throws Exception {
		SeedFiles.Contents contents = new SeedFiles(mapper).read();
		assertThat(contents.base().services()).hasSize(13);
		assertThat(contents.categories()).hasSize(5);
		assertThat(contents.categories()).allSatisfy((seed) -> {
			assertThat(seed.services()).allSatisfy((service) -> assertThat(service.formIds()).isNotEmpty());
			assertThat(SeedForms.read(seed).values()).allSatisfy((form) -> assertThat(form.fields()).isNotEmpty());
		});
	}

	@Test
	void refusesTheSameUuidInTwoFiles() {
		Seed.SeedForm form = new Seed.SeedForm(null, UUID.randomUUID(), "A");
		Seed seed = new Seed(null, null, null, List.of(form), null);
		SeedUuids uuids = new SeedUuids();
		uuids.add("a.json", seed);
		assertThatThrownBy(() -> uuids.add("b.json", seed)).hasMessageContaining("já existe em a.json");
	}

	@Test
	void refusesRepeatedNumbers() {
		List<Seed.SeedForm> forms = List.of(new Seed.SeedForm(mapper.readTree("2"), UUID.randomUUID(), "A"),
				new Seed.SeedForm(mapper.readTree("2"), UUID.randomUUID(), "B"));
		assertThatThrownBy(() -> SeedNumbers.number(forms, Seed.SeedForm::id)).hasMessageContaining("repetido");
	}

}
