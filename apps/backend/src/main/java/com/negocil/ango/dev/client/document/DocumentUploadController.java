package com.negocil.ango.dev.client.document;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.document.DocumentResponse;
import java.io.IOException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
class DocumentUploadController {

	private final DocumentUploads documents;

	DocumentUploadController(DocumentUploads documents) {
		this.documents = documents;
	}

	@PostMapping("/api/client/documents")
	@ResponseStatus(HttpStatus.CREATED)
	DocumentResponse upload(@AuthenticationPrincipal User user, @RequestParam MultipartFile file) throws IOException {
		return DocumentResponse.of(documents.upload(user, file.getOriginalFilename(), file.getBytes()));
	}

}
