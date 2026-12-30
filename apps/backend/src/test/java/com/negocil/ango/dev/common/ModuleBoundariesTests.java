package com.negocil.ango.dev.common;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Set;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;

/**
 * Protege a separação do backend: common não conhece admin nem client, e estas duas não se conhecem uma à
 * outra. Se este teste falhar, o código partilhado tem de passar para common.
 */
class ModuleBoundariesTests {

	private static final Path ROOT = Path.of("src/main/java/com/negocil/ango/dev");

	@Test
	void onlyTheApplicationAndTheThreeFoldersExist() throws IOException {
		try (Stream<Path> entries = Files.list(ROOT)) {
			assertThat(entries.map((entry) -> entry.getFileName().toString()).filter((name) -> !name.startsWith(".")))
				.contains("Application.java", "common")
				.isSubsetOf("Application.java", "admin", "client", "common");
		}
	}

	@Test
	void noFolderUsesWhatItShouldNot() throws IOException {
		assertThat(filesThatMention("common", "admin", "client")).isEmpty();
		assertThat(filesThatMention("admin", "client")).isEmpty();
		assertThat(filesThatMention("client", "admin")).isEmpty();
	}

	private static List<Path> filesThatMention(String folder, String... forbidden) throws IOException {
		Path start = ROOT.resolve(folder);
		if (Files.notExists(start)) {
			return List.of();
		}
		try (Stream<Path> files = Files.walk(start)) {
			return files.filter((file) -> file.toString().endsWith(".java"))
				.filter((file) -> Set.of(forbidden).stream().anyMatch((name) -> mentions(file, name)))
				.toList();
		}
	}

	private static boolean mentions(Path file, String folder) {
		try {
			return Files.readString(file).contains("com.negocil.ango.dev." + folder + ".");
		}
		catch (IOException exception) {
			throw new java.io.UncheckedIOException(exception);
		}
	}

}
