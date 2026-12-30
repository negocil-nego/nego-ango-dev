package com.negocil.ango.dev.admin.auth;

import com.negocil.ango.dev.common.auth.Role;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

/** O perfil e o acesso de uma conta. O {@code adminRoleId} é obrigatório quando o perfil é ADMIN. */
record AccessRequest(@NotNull Role role, UUID adminRoleId, boolean active) {
}
