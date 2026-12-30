package com.negocil.ango.dev.admin.seed;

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
		assertThat(contents.base().serviceGroups()).isNotEmpty();
		assertThat(contents.categories()).isNotEmpty().allSatisfy((seed) -> {
			assertThat(seed.services()).allSatisfy((service) -> assertThat(service.formIds()).isNotEmpty());
			assertThat(SeedForms.read(seed).values()).allSatisfy((form) -> assertThat(form.fields()).isNotEmpty());
		});
	}

	@Test
	void refusesTheSameUuidInTwoFiles() {
		Seed.SeedForm form = new Seed.SeedForm(null, UUID.randomUUID(), "A", null, null);
		Seed seed = new Seed(null, null, null, List.of(form), null);
		SeedUuids uuids = new SeedUuids();
		uuids.add("a.json", seed);
		assertThatThrownBy(() -> uuids.add("b.json", seed)).hasMessageContaining("já existe em a.json");
	}

	@Test
	void refusesRepeatedNumbers() {
		List<Seed.SeedForm> forms = List.of(new Seed.SeedForm(mapper.readTree("2"), UUID.randomUUID(), "A", null, null),
				new Seed.SeedForm(mapper.readTree("2"), UUID.randomUUID(), "B", null, null));
		assertThatThrownBy(() -> SeedNumbers.number(forms, Seed.SeedForm::id)).hasMessageContaining("repetido");
	}

	@Test
	void servicesReuseTheSharedForm() throws Exception {
		SeedFiles.Contents contents = new SeedFiles(mapper).read();
		Seed.SeedForm shared = contents.base().forms().getFirst();
		assertThat(contents.categories()).filteredOn((seed) -> seed.forms().getFirst().uuid().equals(shared.uuid()))
			.hasSizeGreaterThanOrEqualTo(3)
			.allSatisfy((seed) -> assertThat(SeedForms.read(seed).get(1).fields()).extracting("key")
				.containsExactly("entity", "reference", "value"));
	}

	@Test
	void refusesAnUnknownFormKey() {
		Seed base = new Seed(null, null, null, null, null);
		Seed.SeedForm form = new Seed.SeedForm(null, null, null, null, "OTHER");
		Seed seed = new Seed(null, null, null, List.of(form), null);
		assertThatThrownBy(() -> new SharedForms(base).expand(seed)).hasMessageContaining("OTHER");
	}

}
