package com.negocil.ango.dev.common.auth;

import java.util.Collection;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface UserRepository extends JpaRepository<User, Long> {

	/** Lê a conta, o cargo e as permissões de uma vez, porque corre em cada pedido. */
	@EntityGraph(attributePaths = { "adminRole", "adminRole.permissions" })
	Optional<User> findByUuid(UUID uuid);

	Optional<User> findByEmailIgnoreCase(String email);

	Optional<User> findByFirebaseUid(String firebaseUid);

	boolean existsByUsername(String username);

	@Query("""
			select u from User u
			where u.role in :roles and u.active in :active
			  and (lower(u.name) like lower(concat('%', :search, '%'))
			   or lower(u.email) like lower(concat('%', :search, '%')))
			""")
	Page<User> search(String search, Collection<Role> roles, Collection<Boolean> active, Pageable pageable);

	long countByAdminRole(AdminRole adminRole);

	long countByRoleInAndActiveIn(Collection<Role> roles, Collection<Boolean> active);

}
