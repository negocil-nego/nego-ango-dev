"use client";

import type { Permission, User } from "@nego-ango/web-core";
import { useApi } from "@nego-ango/web-core";

/**
 * O que o cargo de quem entrou deixa fazer. Serve só para esconder o que não se pode usar: quem recusa os
 * pedidos é o backend, em cada rota.
 */
export function usePermissions() {
  const { data: me, error } = useApi<User>("/me");
  const permissions = me?.adminRole?.permissions ?? [];
  return { me, error, can: (permission: Permission) => permissions.includes(permission) };
}
