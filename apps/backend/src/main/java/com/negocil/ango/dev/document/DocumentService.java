package com.negocil.ango.dev.document;

import com.negocil.ango.dev.auth.User;
import com.negocil.ango.dev.common.ApiException;
import java.util.UUID;
import org.springframework.stereotype.Service;

/** Enviar e ler documentos. As outras pastas só guardam uma referência ao {@link Document}. */
@Service
public class DocumentService {

	private static final int MAX_NAME = 200;

	private final DocumentRepository documents;

	private final FileStorage storage;

	DocumentService(DocumentRepository documents, FileStorage storage) {
		this.documents = documents;
		this.storage = storage;
	}

	record Content(Document document, byte[] bytes) {
	}

	/** Só fica registado depois de o envio ter corrido bem. */
	Document upload(User owner, String originalName, byte[] content) {
		String contentType = DocumentType.detect(content).contentType();
		Document document = new Document(owner, cleanName(originalName), contentType, content.length);
		storage.write(document.getStorageKey(), contentType, content);
		return documents.save(document);
	}

	/** Quem não pode ler recebe a mesma resposta que receberia se o ficheiro não existisse. */
	Content read(User user, String code) {
		Document document = documents.findByCode(code)
			.filter((found) -> found.canBeReadBy(user))
			.orElseThrow(() -> ApiException.notFound("Documento não encontrado."));
		return new Content(document, storage.read(document.getStorageKey()));
	}

	/** Um documento desta pessoa, para o juntar a um pedido. */
	public Document owned(User owner, UUID id) {
		return documents.findByUuidAndOwner(id, owner)
			.orElseThrow(() -> ApiException.invalid("O documento já não existe. Envie-o novamente."));
	}

	private String cleanName(String name) {
		String clean = (name == null) ? "" : name.replaceAll(".*[/\\\\]", "").replaceAll("\\p{Cntrl}", "").strip();
		if (clean.isEmpty()) {
			return "documento";
		}
		return clean.substring(Math.max(0, clean.length() - MAX_NAME));
	}

}
