package com.negocil.ango.dev.common.submission;

import com.negocil.ango.dev.common.catalog.FormDefinition;
import com.negocil.ango.dev.common.core.BaseEntity;
import com.negocil.ango.dev.common.project.FlowContent;
import com.negocil.ango.dev.common.project.FlowVersion;
import com.negocil.ango.dev.common.project.Project;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** Um formulário enviado por um cliente final. Os nomes ficam copiados, para o histórico não mudar. */
@Entity
@Table(name = "submissions")
public class Submission extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "project_id")
	private Project project;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "flow_version_id")
	private FlowVersion flowVersion;

	private UUID serviceId;

	private String serviceName;

	private String formId;

	private String formName;

	@JdbcTypeCode(SqlTypes.JSON)
	private Map<String, String> formValues;

	@JdbcTypeCode(SqlTypes.JSON)
	private Map<String, String> metadata;

	private String idempotencyKey;

	private Instant createdAt = Instant.now();

	protected Submission() {
	}

	public Submission(Project project, FlowVersion flowVersion, FlowContent.Service service, FormDefinition form,
			Map<String, String> formValues, Map<String, String> metadata, String idempotencyKey) {
		this.project = project;
		this.flowVersion = flowVersion;
		this.serviceId = service.id();
		this.serviceName = service.name();
		this.formId = form.id();
		this.formName = form.name();
		this.formValues = formValues;
		this.metadata = metadata;
		this.idempotencyKey = idempotencyKey;
	}

	public Project getProject() {
		return project;
	}

	public UUID getServiceId() {
		return serviceId;
	}

	public String getServiceName() {
		return serviceName;
	}

	public String getFormId() {
		return formId;
	}

	public String getFormName() {
		return formName;
	}

	public Map<String, String> getFormValues() {
		return formValues;
	}

	public Map<String, String> getMetadata() {
		return metadata;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

}
