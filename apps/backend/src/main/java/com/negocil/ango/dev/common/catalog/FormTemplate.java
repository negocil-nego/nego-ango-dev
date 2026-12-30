package com.negocil.ango.dev.common.catalog;

import com.negocil.ango.dev.common.core.BaseEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.util.List;
import java.util.UUID;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** Formulário base. Ao ser usado num serviço é copiado, por isso editá-lo não altera os serviços existentes. */
@Entity
@Table(name = "forms")
public class FormTemplate extends BaseEntity {

	private String name;

	@JdbcTypeCode(SqlTypes.JSON)
	private List<FormField> fields;

	protected FormTemplate() {
	}

	public FormTemplate(UUID uuid, String name, List<FormField> fields) {
		super(uuid);
		update(name, fields);
	}

	public void update(String name, List<FormField> fields) {
		this.name = name;
		this.fields = fields;
	}

	public String getName() {
		return name;
	}

	public FormDefinition toDefinition() {
		return new FormDefinition(getUuid().toString(), name, fields);
	}

}
