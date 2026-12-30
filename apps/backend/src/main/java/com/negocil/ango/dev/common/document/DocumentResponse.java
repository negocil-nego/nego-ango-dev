package com.negocil.ango.dev.common.document;

import java.util.UUID;

/** O {@code url} é um link curto desta plataforma. Nunca diz onde o ficheiro está guardado. */
public record DocumentResponse(UUID id, String name, String contentType, long size, String url) {

	public static DocumentResponse of(Document document) {
		return (document == null) ? null : new DocumentResponse(document.getUuid(), document.getName(),
				document.getContentType(), document.getSize(), "/d/" + document.getCode());
	}

}
