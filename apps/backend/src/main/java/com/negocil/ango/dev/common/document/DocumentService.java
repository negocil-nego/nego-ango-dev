package com.negocil.ango.dev.common.document;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.ApiException;
import org.springframework.stereotype.Service;

/** Abrir documentos. Quem os envia é a pasta client. */
@Service
public class DocumentService {

	private final DocumentRepository documents;

	private final FileStorage storage;

	DocumentService(DocumentRepository documents, FileStorage storage) {
		this.documents = documents;
		this.storage = storage;
	}

	record Content(Document document, byte[] bytes) {
	}

	/** Quem não pode ler recebe a mesma resposta que receberia se o ficheiro não existisse. */
	Content read(User user, String code) {
		Document document = documents.findByCode(code)
			.filter((found) -> found.canBeReadBy(user))
			.orElseThrow(() -> ApiException.notFound("Documento não encontrado."));
		return new Content(document, storage.read(document.getStorageKey()));
	}

}
