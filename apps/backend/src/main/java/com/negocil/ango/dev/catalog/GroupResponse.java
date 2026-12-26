package com.negocil.ango.dev.catalog;

import java.util.UUID;

public record GroupResponse(UUID id, String name, int position) {

	static GroupResponse of(ServiceGroup group) {
		return new GroupResponse(group.getUuid(), group.getName(), group.getPosition());
	}

}
