package com.negocil.ango.dev.client.document;

import com.negocil.ango.dev.common.core.ApiException;
import java.util.Arrays;

/** Os tipos aceites, reconhecidos pelos primeiros bytes. O tipo que o browser indica pode ser falso. */
enum DocumentType {

	PDF("application/pdf", new byte[] { '%', 'P', 'D', 'F', '-' }),

	JPEG("image/jpeg", new byte[] { (byte) 0xFF, (byte) 0xD8, (byte) 0xFF }),

	PNG("image/png", new byte[] { (byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1A, '\n' });

	private final String contentType;

	private final byte[] signature;

	DocumentType(String contentType, byte[] signature) {
		this.contentType = contentType;
		this.signature = signature;
	}

	static DocumentType detect(byte[] content) {
		return Arrays.stream(values())
			.filter((type) -> content.length > type.signature.length
					&& Arrays.equals(content, 0, type.signature.length, type.signature, 0, type.signature.length))
			.findFirst()
			.orElseThrow(() -> ApiException.invalid("O ficheiro tem de ser um PDF, um JPEG ou um PNG."));
	}

	String contentType() {
		return contentType;
	}

}
