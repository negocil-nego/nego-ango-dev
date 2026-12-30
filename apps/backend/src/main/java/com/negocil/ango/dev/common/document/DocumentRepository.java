package com.negocil.ango.dev.common.document;

import com.negocil.ango.dev.common.auth.User;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface DocumentRepository extends JpaRepository<Document, Long> {

	Optional<Document> findByCode(String code);

	Optional<Document> findByUuidAndOwner(UUID uuid, User owner);

	/** Os que ninguém usa: um envio que ficou a meio ou um documento que foi substituído por outro. */
	@Query("""
			select d from Document d where d.createdAt < :before
			and not exists (select 1 from ServiceContract c where c.document = d)
			and not exists (select 1 from PublisherProfile p where p.identityDocument = d or p.taxDocument = d)
			""")
	List<Document> findUnused(Instant before);

}
