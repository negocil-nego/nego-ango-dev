package com.negocil.ango.dev.audit;

import com.negocil.ango.dev.auth.User;
import org.springframework.stereotype.Component;

/** Os controladores de administração chamam-no depois de cada alteração feita com sucesso. */
@Component
public class AuditLog {

	private final AuditEntryRepository entries;

	AuditLog(AuditEntryRepository entries) {
		this.entries = entries;
	}

	public void record(User admin, AuditAction action, String target) {
		entries.save(new AuditEntry(admin, action, target));
	}

}
