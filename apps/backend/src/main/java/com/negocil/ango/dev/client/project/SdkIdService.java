package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.project.SdkAccess;
import java.util.UUID;
import java.util.function.Consumer;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Trocar, desactivar e activar o projectId dos SDKs. */
@Service
@Transactional
public class SdkIdService {

	private final ProjectService projects;

	public SdkIdService(ProjectService projects) {
		this.projects = projects;
	}

	public ProjectState rotate(User owner, UUID id) {
		return change(owner, id, SdkAccess::rotate);
	}

	public ProjectState disable(User owner, UUID id) {
		return change(owner, id, SdkAccess::disable);
	}

	public ProjectState enable(User owner, UUID id) {
		return change(owner, id, SdkAccess::enable);
	}

	private ProjectState change(User owner, UUID id, Consumer<SdkAccess> action) {
		action.accept(projects.lock(owner, id).getSdk());
		return projects.get(owner, id);
	}

}
