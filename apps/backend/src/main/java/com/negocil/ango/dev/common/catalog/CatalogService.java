package com.negocil.ango.dev.common.catalog;

import com.negocil.ango.dev.common.auth.OwnedEntity;
import com.negocil.ango.dev.common.auth.User;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Um serviço do catálogo, como a ZAP ou a DSTV. O nome, o logótipo e os formulários estão
 * nas versões; aqui fica o que é comum a todas.
 */
@Entity
@Table(name = "services")
public class CatalogService extends OwnedEntity {

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "group_id")
	private ServiceGroup group;

	@OneToMany(mappedBy = "service", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("number")
	private List<ServiceVersion> versions = new ArrayList<>();

	@OneToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "approved_version_id")
	private ServiceVersion approvedVersion;

	private boolean suspended;

	protected CatalogService() {
	}

	public CatalogService(UUID uuid, ServiceGroup group, User owner) {
		super(uuid, owner);
		this.group = group;
	}

	/** Altera a versão em curso, ou abre uma nova se a última já foi aprovada. */
	public ServiceVersion edit(ServiceGroup group, ServiceRequest content) {
		ServiceVersion latest = latestVersion();
		if (latest == null || latest.getStatus() == VersionStatus.APPROVED) {
			latest = new ServiceVersion(this, versions.size() + 1, content);
			versions.add(latest);
		}
		else {
			latest.edit(content);
		}
		this.group = group;
		return latest;
	}

	public void markApproved(ServiceVersion version) {
		approvedVersion = version;
	}

	public void setSuspended(boolean suspended) {
		this.suspended = suspended;
	}

	public ServiceVersion latestVersion() {
		return versions.isEmpty() ? null : versions.getLast();
	}

	/** Pode aparecer nos fluxos publicados e nos SDKs. */
	public boolean isAvailable() {
		return approvedVersion != null && !suspended;
	}

	public ServiceGroup getGroup() {
		return group;
	}

	public ServiceVersion getApprovedVersion() {
		return approvedVersion;
	}

	public boolean isSuspended() {
		return suspended;
	}

}
