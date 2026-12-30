package com.negocil.ango.dev.admin.seed;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

/** Lê o nego-seed.json e os ficheiros de cada categoria, e pára com um erro claro se algo não bater certo. */
@Component
class SeedFiles {

	private static final String BASE = "classpath:db/seed/nego-seed.json";

	private static final String CATEGORIES = "classpath*:db/seed/*/*.json";

	private final JsonMapper jsonMapper;

	SeedFiles(JsonMapper jsonMapper) {
		this.jsonMapper = jsonMapper;
	}

	/** O ficheiro base, com administradores e grupos, e um seed por cada ficheiro das categorias. */
	record Contents(Seed base, List<Seed> categories) {
	}

	Contents read() throws IOException {
		PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
		SeedUuids uuids = new SeedUuids();
		Seed base = read(resolver.getResource(BASE), uuids, null, null);
		SharedForms shared = new SharedForms(base);
		Map<Integer, Seed.SeedGroup> groups = groups(base);

		Resource[] resources = resolver.getResources(CATEGORIES);
		Arrays.sort(resources, Comparator.comparing(Resource::getDescription));
		List<Seed> categories = new ArrayList<>();
		for (Resource resource : resources) {
			categories.add(read(resource, uuids, groups, shared));
		}
		return new Contents(base, categories);
	}

	static Map<Integer, Seed.SeedGroup> groups(Seed base) {
		return SeedNumbers.number(base.serviceGroups(), Seed.SeedGroup::id);
	}

	private Seed read(Resource resource, SeedUuids uuids, Map<Integer, Seed.SeedGroup> groups, SharedForms shared) {
		try (InputStream input = resource.getInputStream()) {
			Seed seed = jsonMapper.readValue(input, Seed.class);
			uuids.add(resource.getFilename(), seed);
			seed = ((shared != null) ? shared : new SharedForms(seed)).expand(seed);
			check(seed, (groups != null) ? groups : groups(seed));
			return seed;
		}
		catch (IOException | RuntimeException exception) {
			throw new IllegalStateException(
					"Seed inválido em %s: %s".formatted(resource.getFilename(), exception.getMessage()), exception);
		}
	}

	private static void check(Seed seed, Map<Integer, Seed.SeedGroup> groups) {
		var forms = SeedForms.read(seed);
		for (Seed.SeedService service : seed.services()) {
			SeedNumbers.find(groups, service.groupId(), "groupId");
			service.formIds().forEach((id) -> SeedNumbers.find(forms, id, "formId"));
		}
	}

}
