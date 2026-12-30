package com.negocil.ango.dev.common.project;

import com.negocil.ango.dev.common.catalog.FormDefinition;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

/**
 * O desenho feito no editor: grupos, com serviços dentro. Um grupo só chega aos SDKs se
 * estiver ligado ao início do fluxo.
 */
public record FlowGraph(@NotNull @Valid @Size(max = 50) List<@NotNull GroupNode> groups) {

	public record GroupNode(@NotBlank @Size(max = 60) String id, @NotBlank @Size(max = 120) String name,
			boolean connected, double x, double y, @NotNull @Valid @Size(max = 50) List<@NotNull ServiceNode> services) {
	}

	/** Os formulários são uma cópia que o utilizador pode ajustar no seu projecto. */
	public record ServiceNode(@NotBlank @Size(max = 60) String id, @NotNull UUID serviceId,
			@NotNull @Valid @Size(max = 20) List<@NotNull FormDefinition> forms) {
	}

	public static FlowGraph empty() {
		return new FlowGraph(List.of());
	}

}
