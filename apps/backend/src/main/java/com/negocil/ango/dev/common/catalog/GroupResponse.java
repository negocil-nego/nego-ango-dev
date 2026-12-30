package com.negocil.ango.dev.common.catalog;

import java.util.UUID;

public record GroupResponse(UUID id, String name, int position) {

	public static GroupResponse of(ServiceGroup group) {
		return new GroupResponse(group.getUuid(), group.getName(), group.getPosition());
	}

}
