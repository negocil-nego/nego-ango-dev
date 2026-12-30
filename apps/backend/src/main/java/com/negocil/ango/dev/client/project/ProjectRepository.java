package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.project.Project;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

public interface ProjectRepository extends JpaRepository<Project, Long> {

	List<Project> findByOwnerAndDeletedAtIsNullOrderByIdDesc(User owner);

	Optional<Project> findByUuidAndOwnerAndDeletedAtIsNull(UUID uuid, User owner);

	/** Bloqueia o projecto até ao fim da transacção, para gravações e publicações simultâneas seguirem em fila. */
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	Optional<Project> findLockedByUuidAndOwnerAndDeletedAtIsNull(UUID uuid, User owner);

}
