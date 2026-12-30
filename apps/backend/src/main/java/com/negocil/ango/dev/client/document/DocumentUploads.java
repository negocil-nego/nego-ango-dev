package com.negocil.ango.dev.client.document;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.ApiException;
import com.negocil.ango.dev.common.document.Document;
import com.negocil.ango.dev.common.document.DocumentRepository;
import com.negocil.ango.dev.common.document.FileStorage;
import java.util.UUID;
import org.springframework.stereotype.Service;

/** Receber documentos e juntá-los a um pedido. */
@Service
public class DocumentUploads {

	private static final int MAX_NAME = 200;

	private final DocumentRepository documents;

	private final FileStorage storage;

	DocumentUploads(DocumentRepository documents, FileStorage storage) {
		this.documents = documents;
		this.storage = storage;
	}

	/** Só fica registado depois de o envio ter corrido bem. */
	Document upload(User owner, String originalName, byte[] content) {
		String contentType = DocumentType.detect(content).contentType();
		Document document = new Document(owner, cleanName(originalName), contentType, content.length);
		storage.write(document.getStorageKey(), contentType, content);
		return documents.save(document);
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
