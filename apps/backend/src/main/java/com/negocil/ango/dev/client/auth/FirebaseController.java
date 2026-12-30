package com.negocil.ango.dev.client.auth;

import com.negocil.ango.dev.common.auth.Session;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Tag(name = "Contas")
class FirebaseController {

	private final FirebaseSignIn firebase;

	FirebaseController(FirebaseSignIn firebase) {
		this.firebase = firebase;
	}

	/** O token que o Firebase entrega ao browser depois de a pessoa entrar ou criar conta. */
	public record FirebaseRequest(@NotBlank @Size(max = 4096) String idToken) {
	}

	@PostMapping("/api/auth/firebase")
	@Operation(summary = "Entrar com o Firebase, criando a conta na primeira vez")
	Session firebase(@Valid @RequestBody FirebaseRequest request, HttpServletRequest http) {
		return firebase.signIn(request.idToken(), http.getRemoteAddr());
	}

}
