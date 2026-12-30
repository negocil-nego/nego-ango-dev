package com.negocil.ango.dev.document;

import com.negocil.ango.dev.auth.User;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
class DocumentController {

	private final DocumentService documents;

	DocumentController(DocumentService documents) {
		this.documents = documents;
	}

	@PostMapping("/api/client/documents")
	@ResponseStatus(HttpStatus.CREATED)
	DocumentResponse upload(@AuthenticationPrincipal User user, @RequestParam MultipartFile file) throws IOException {
		return DocumentResponse.of(documents.upload(user, file.getOriginalFilename(), file.getBytes()));
	}

	/**
	 * Abre um link curto, só ao dono e aos administradores. O conteúdo passa por aqui, em vez de um
	 * redireccionamento, para o endereço do armazenamento nunca sair do backend.
	 */
	@GetMapping("/api/d/{code}")
	ResponseEntity<byte[]> read(@AuthenticationPrincipal User user, @PathVariable String code) {
		DocumentService.Content content = documents.read(user, code);
		ContentDisposition disposition = ContentDisposition.inline()
			.filename(content.document().getName(), StandardCharsets.UTF_8)
			.build();
		return ResponseEntity.ok()
			.contentType(MediaType.parseMediaType(content.document().getContentType()))
			.header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
			.cacheControl(CacheControl.noStore())
			.body(content.bytes());
	}

}
