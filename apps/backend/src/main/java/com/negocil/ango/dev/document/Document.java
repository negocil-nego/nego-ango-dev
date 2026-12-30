package com.negocil.ango.dev.document;

import com.negocil.ango.dev.auth.OwnedEntity;
import com.negocil.ango.dev.auth.Role;
import com.negocil.ango.dev.auth.User;
import com.negocil.ango.dev.common.Tokens;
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

	Document(User owner, String name, String contentType, long size) {
		super(owner);
		this.name = name;
		this.contentType = contentType;
		this.size = size;
	}

	boolean canBeReadBy(User user) {
		return user.getRole() == Role.ADMIN || isOwnedBy(user);
	}

	public String getCode() {
		return code;
	}

	String getStorageKey() {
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
