package com.negocil.ango.dev.client.document;

import static org.assertj.core.api.Assertions.assertThatNoException;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.willThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.negocil.ango.dev.common.document.Document;
import com.negocil.ango.dev.common.document.DocumentRepository;
import com.negocil.ango.dev.common.document.FileStorage;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;

class DocumentCleanupTests {

	private final DocumentRepository documents = mock();

	private final FileStorage storage = mock();

	private final DocumentCleanup cleanup = new DocumentCleanup(documents, storage);

	@Test
	void keepsTheFileOfADocumentThatIsInUse() {
		Document used = new Document(null, "usado.pdf", "application/pdf", 1);
		Document unused = new Document(null, "livre.pdf", "application/pdf", 1);
		given(documents.findUnused(any())).willReturn(List.of(used, unused));
		willThrow(new DataIntegrityViolationException("em uso")).given(documents).delete(used);

		assertThatNoException().isThrownBy(() -> cleanup.removeUnused(Instant.now()));

		verify(storage, never()).delete(used.getStorageKey());
		verify(storage).delete(unused.getStorageKey());
	}

}
