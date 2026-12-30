package com.negocil.ango.dev.common.core;

import java.util.Map;
import org.springframework.http.HttpStatus;

/** Erro previsto, com uma mensagem que pode ser mostrada ao utilizador. */
public class ApiException extends RuntimeException {

	private final HttpStatus status;

	private final Map<String, String> fieldErrors;

	public ApiException(HttpStatus status, String message) {
		this(status, message, Map.of());
	}

	public ApiException(HttpStatus status, String message, Map<String, String> fieldErrors) {
		super(message);
		this.status = status;
		this.fieldErrors = fieldErrors;
	}

	public static ApiException notFound(String message) {
		return new ApiException(HttpStatus.NOT_FOUND, message);
	}

	public static ApiException conflict(String message) {
		return new ApiException(HttpStatus.CONFLICT, message);
	}

	public static ApiException invalid(String message) {
		return new ApiException(HttpStatus.UNPROCESSABLE_CONTENT, message);
	}

	public static ApiException invalid(Map<String, String> fieldErrors) {
		return new ApiException(HttpStatus.UNPROCESSABLE_CONTENT, "Verifique os campos assinalados.", fieldErrors);
	}

	public HttpStatus getStatus() {
		return status;
	}

	public Map<String, String> getFieldErrors() {
		return fieldErrors;
	}

}
