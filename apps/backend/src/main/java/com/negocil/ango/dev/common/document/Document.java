package com.negocil.ango.dev.common.document;

import com.negocil.ango.dev.common.auth.OwnedEntity;
import com.negocil.ango.dev.common.auth.Permission;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.Tokens;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.util.UUID;

/** Um ficheiro enviado por um utilizador. O conteúdo está no armazenamento, e aqui ficam os dados dele. */
@Entity
@Table(name = "documents")
public class Document extends OwnedEntity {

	/** O código do link curto. Não tem relação com o sítio onde o ficheiro está guardado. */
	private String code = Tokens.shortCode();

	private String storageKey = "documents/" + UUID.randomUUID();

	private String name;

	private String contentType;

	private long size;

	protected Document() {
	}

	public Document(User owner, String name, String contentType, long size) {
		super(owner);
		this.name = name;
		this.contentType = contentType;
		this.size = size;
	}

	/** O dono e os administradores que vêem documentos, na página deles ou na de um projecto. */
	boolean canBeReadBy(User user) {
		return isOwnedBy(user) || user.can(Permission.DOCUMENTS_VIEW) || user.can(Permission.PROJECTS_VIEW);
	}

	public String getCode() {
		return code;
	}

	public String getStorageKey() {
		return storageKey;
	}

	public String getName() {
		return name;
	}

	public String getContentType() {
		return contentType;
	}

	public long getSize() {
		return size;
	}

}
