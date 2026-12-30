package com.negocil.ango.dev.common.auth;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface UserRepository extends JpaRepository<User, Long> {

	Optional<User> findByUuid(UUID uuid);

	Optional<User> findByEmailIgnoreCase(String email);

	Optional<User> findByFirebaseUid(String firebaseUid);

	boolean existsByUsername(String username);

	@Query("""
			select u from User u
			where lower(u.name) like lower(concat('%', :search, '%'))
			   or lower(u.email) like lower(concat('%', :search, '%'))
			""")
	Page<User> search(String search, Pageable pageable);

}
