package com.negocil.ango.dev.common.catalog;

import com.negocil.ango.dev.common.core.BaseEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "service_groups")
public class ServiceGroup extends BaseEntity {

	private String name;

	private int position;

	protected ServiceGroup() {
	}

	public ServiceGroup(UUID uuid, String name, int position) {
		super(uuid);
		this.name = name;
		this.position = position;
	}

	public void update(String name, int position) {
		this.name = name;
		this.position = position;
	}

	public String getName() {
		return name;
	}

	public int getPosition() {
		return position;
	}

}
