package com.negocil.ango.dev.catalog;

import com.negocil.ango.dev.auth.User;
import com.negocil.ango.dev.common.BaseEntity;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Um serviço do catálogo, como a Ande ou a Angoplay. O nome, o logótipo e os formulários estão
 * nas versões; aqui fica o que é comum a todas.
 */
@Entity
@Table(name = "services")
public class CatalogService extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "group_id")
	private ServiceGroup group;

	/** Vazio quando o serviço pertence à plataforma. */
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "owner_id")
	private User owner;

	@OneToMany(mappedBy = "service", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("number")
	private List<ServiceVersion> versions = new ArrayList<>();

	@OneToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "approved_version_id")
	private ServiceVersion approvedVersion;

	private boolean suspended;

	private Instant createdAt = Instant.now();

	protected CatalogService() {
	}

	public CatalogService(UUID uuid, ServiceGroup group, User owner) {
		super(uuid);
		this.group = group;
		this.owner = owner;
	}

	/** Altera a versão em curso, ou abre uma nova se a última já foi aprovada. */
	public ServiceVersion edit(ServiceGroup group, String name, String logo, List<FormDefinition> forms) {
		ServiceVersion latest = latestVersion();
		if (latest == null || latest.getStatus() == VersionStatus.APPROVED) {
			latest = new ServiceVersion(this, versions.size() + 1, name, logo, forms);
			versions.add(latest);
		}
		else {
			latest.edit(name, logo, forms);
		}
		this.group = group;
		return latest;
	}

	void markApproved(ServiceVersion version) {
		approvedVersion = version;
	}

	void setSuspended(boolean suspended) {
		this.suspended = suspended;
	}

	public ServiceVersion latestVersion() {
		return versions.isEmpty() ? null : versions.getLast();
	}

	/** Pode aparecer nos fluxos publicados e nos SDKs. */
	public boolean isAvailable() {
		return approvedVersion != null && !suspended;
	}

	public boolean isOwnedBy(User user) {
		return owner != null && owner.getId().equals(user.getId());
	}

	public ServiceGroup getGroup() {
		return group;
	}

	public User getOwner() {
		return owner;
	}

	public ServiceVersion getApprovedVersion() {
		return approvedVersion;
	}

	public boolean isSuspended() {
		return suspended;
	}

}
