package com.negocil.ango.dev.client;

import static org.assertj.core.api.Assertions.assertThat;

import com.negocil.ango.dev.client.auth.FirebaseTokenVerifier.FirebaseAccount;
import com.negocil.ango.dev.common.auth.AdminRole;
import com.negocil.ango.dev.common.auth.AdminRoleRepository;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.auth.UserRepository;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpMethod;
import org.springframework.security.crypto.password.PasswordEncoder;
import tools.jackson.databind.JsonNode;

/** As contas dos clientes, criadas no Firebase, e as antigas, com a senha no backend. */
class FirebaseSignInTests extends IntegrationTest {

	@Autowired
	private UserRepository users;

	@Autowired
	private AdminRoleRepository roles;

	@Autowired
	private PasswordEncoder passwordEncoder;

	private void oldAccount(String username, AdminRole role) {
		User user = new User(UUID.randomUUID(), "Conta antiga", username, username + "@example.com", null,
				passwordEncoder.encode("senha-comprida"));
		user.changeAccess(role, true);
		users.save(user);
	}

	private void login(String email, String password, int expectedStatus) {
		call(HttpMethod.POST, "/api/auth/login", (String) null, Map.of("email", email, "password", password),
				expectedStatus);
	}

	@Test
	void theFirstSignInCreatesTheAccountAndTheNextOnesReuseIt() {
		FirebaseAccount account = new FirebaseAccount("uid-1", "Ana.Silva+loja@example.com", "Ana Silva");
		JsonNode first = signIn(account, 200);
		assertThat(first.get("user").get("name").asString()).isEqualTo("Ana Silva");
		assertThat(first.get("user").get("username").asString()).isEqualTo("ana.silvaloja");
		assertThat(first.get("user").get("role").asString()).isEqualTo("CLIENT");

		JsonNode me = call(HttpMethod.GET, "/api/me", first.get("token").asString(), null, 200);
		assertThat(signIn(account, 200).get("user").get("id")).isEqualTo(me.get("id"));
		login("ana.silva+loja@example.com", "qualquer-senha", 401);
	}

	@Test
	void anEmailIsEnoughAndATakenOrShortUsernameGetsASuffix() {
		assertThat(signIn(new FirebaseAccount("uid-2", "rui@example.com", null), 200).get("user")
			.get("name")
			.asString()).isEqualTo("rui");
		assertThat(signIn(new FirebaseAccount("uid-3", "rui@example.org", "Rui"), 200).get("user")
			.get("username")
			.asString()).matches("rui-[0-9a-f]{8}");
		assertThat(signIn(new FirebaseAccount("uid-4", "é@example.org", "É"), 200).get("user")
			.get("username")
			.asString()).matches("conta-[0-9a-f]{8}");
	}

	@Test
	void anOldAccountKeepsItsDataAndLosesTheOldPassword() {
		oldAccount("ze", null);
		login("ZE@example.com", "outra-senha", 401);
		login("ZE@example.com", "senha-comprida", 200);

		JsonNode linked = signIn(new FirebaseAccount("uid-5", "Ze@example.com", "Zé"), 200);
		assertThat(linked.get("user").get("username").asString()).isEqualTo("ze");
		login("ze@example.com", "senha-comprida", 401);
	}

	@Test
	void anAdministratorKeepsThePasswordOfThePanel() {
		oldAccount("chefe", roles.findByFullAccessTrue());
		signIn(new FirebaseAccount("uid-6", "chefe@example.com", "Chefe"), 409);
		login("chefe@example.com", "senha-comprida", 200);
	}

	@Test
	void aDisabledAccountCannotSignIn() {
		FirebaseAccount account = new FirebaseAccount("uid-7", "bloqueada@example.com", "Bloqueada");
		String id = signIn(account, 200).get("user").get("id").asString();
		call(HttpMethod.PUT, "/api/admin/users/" + id, adminToken(), Map.of("role", "CLIENT", "active", false), 200);
		signIn(account, 403);
	}

}
