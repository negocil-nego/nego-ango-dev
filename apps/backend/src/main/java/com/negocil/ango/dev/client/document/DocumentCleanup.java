package com.negocil.ango.dev.client.document;

import com.negocil.ango.dev.common.document.Document;
import com.negocil.ango.dev.common.document.DocumentRepository;
import com.negocil.ango.dev.common.document.FileStorage;
import java.time.Duration;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Apaga os documentos que ninguém usa, para não guardar dados pessoais sem necessidade. */
@Component
class DocumentCleanup {

	private static final Logger log = LoggerFactory.getLogger(DocumentCleanup.class);

	/** Tempo para a pessoa acabar de preencher o formulário depois de enviar o ficheiro. */
	private static final Duration GRACE = Duration.ofHours(24);

	private final DocumentRepository documents;

	private final FileStorage storage;

	DocumentCleanup(DocumentRepository documents, FileStorage storage) {
		this.documents = documents;
		this.storage = storage;
	}

	@Scheduled(initialDelay = 60_000, fixedDelay = 3_600_000)
	void removeUnused() {
		removeUnused(Instant.now().minus(GRACE));
	}

	void removeUnused(Instant before) {
		for (Document document : documents.findUnused(before)) {
			try {
				// Se alguém o usou entretanto, a base de dados recusa e o ficheiro fica.
				documents.delete(document);
				storage.delete(document.getStorageKey());
			}
			catch (DataIntegrityViolationException inUse) {
				log.info("O documento {} passou a ser usado e não foi apagado", document.getUuid());
			}
			catch (RuntimeException ex) {
				log.warn("Não foi possível apagar o ficheiro {}", document.getStorageKey(), ex);
			}
		}
	}

}
