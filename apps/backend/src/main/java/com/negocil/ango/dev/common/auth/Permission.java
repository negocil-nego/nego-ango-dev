package com.negocil.ango.dev.common.auth;

/**
 * O que um cargo pode deixar fazer. Cada menu do web-admin tem uma permissão para ver e, quando há algo para
 * alterar, outra para gerir. Os nomes ficam guardados na base de dados: mudar um exige uma migração.
 */
public enum Permission {

	OVERVIEW_VIEW,

	PROJECTS_VIEW, PROJECTS_MANAGE(PROJECTS_VIEW),

	USERS_VIEW, USERS_MANAGE(USERS_VIEW),

	ROLES_VIEW, ROLES_MANAGE(ROLES_VIEW),

	DOCUMENTS_VIEW, DOCUMENTS_MANAGE(DOCUMENTS_VIEW),

	SERVICES_VIEW, SERVICES_MANAGE(SERVICES_VIEW),

	GROUPS_VIEW, GROUPS_MANAGE(GROUPS_VIEW),

	FORMS_VIEW, FORMS_MANAGE(FORMS_VIEW),

	REVIEWS_VIEW, REVIEWS_MANAGE(REVIEWS_VIEW),

	DELIVERIES_VIEW, DELIVERIES_MANAGE(DELIVERIES_VIEW),

	AUDIT_VIEW,

	/** Usar o editor de fluxos com os projectos do próprio administrador. */
	EDITOR_USE;

	/** Quem gere também tem de ver. */
	private final Permission needs;

	Permission() {
		this(null);
	}

	Permission(Permission needs) {
		this.needs = needs;
	}

	public Permission needs() {
		return needs;
	}

}
