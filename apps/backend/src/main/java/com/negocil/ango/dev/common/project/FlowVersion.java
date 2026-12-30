package com.negocil.ango.dev.common.project;

import com.negocil.ango.dev.common.core.BaseEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** Uma publicação do fluxo. Nunca é alterada; publicar de novo cria outra. */
@Entity
@Table(name = "flow_versions")
public class FlowVersion extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "project_id")
	private Project project;

	private int number;

	@JdbcTypeCode(SqlTypes.JSON)
	private FlowGraph graph;

	@JdbcTypeCode(SqlTypes.JSON)
	private FlowContent content;

	private Instant publishedAt = Instant.now();

	protected FlowVersion() {
	}

	public FlowVersion(Project project, int number, FlowGraph graph, FlowContent content) {
		this.project = project;
		this.number = number;
		this.graph = graph;
		this.content = content;
	}

	public Project getProject() {
		return project;
	}

	public int getNumber() {
		return number;
	}

	public FlowGraph getGraph() {
		return graph;
	}

	public FlowContent getContent() {
		return content;
	}

	public Instant getPublishedAt() {
		return publishedAt;
	}

}
