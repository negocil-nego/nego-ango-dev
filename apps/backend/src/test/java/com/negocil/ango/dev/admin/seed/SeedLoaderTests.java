package com.negocil.ango.dev.admin.seed;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import com.negocil.ango.dev.admin.catalog.PlatformCatalog;
import com.negocil.ango.dev.common.auth.AdminRoleRepository;
import com.negocil.ango.dev.common.auth.UserRepository;
import com.negocil.ango.dev.common.catalog.FormTemplateRepository;
import com.negocil.ango.dev.common.catalog.ServiceGroup;
import com.negocil.ango.dev.common.catalog.ServiceGroupRepository;
import com.negocil.ango.dev.common.catalog.ServiceRequest;
import com.negocil.ango.dev.common.config.AngoProperties;
import java.time.Duration;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.security.crypto.password.PasswordEncoder;
import tools.jackson.databind.json.JsonMapper;

class SeedLoaderTests {

	@Test
	void loadsEverySeedFileWithAutoIds() throws Exception {
		AngoProperties properties = new AngoProperties(new AngoProperties.Jwt("secret", Duration.ofHours(1)),
				new AngoProperties.Seed(true, "admin-local-2026"),
				new AngoProperties.Webhooks(false, Duration.ofSeconds(5)),
				new AngoProperties.Limits(10, 60, 20, 60, 120),
				new AngoProperties.Firebase("project", "bucket", "conta.json"));
		UserRepository users = mock(UserRepository.class);
		AdminRoleRepository roles = mock(AdminRoleRepository.class);
		ServiceGroupRepository groups = mock(ServiceGroupRepository.class);
		FormTemplateRepository forms = mock(FormTemplateRepository.class);
		PlatformCatalog catalog = mock(PlatformCatalog.class);
		PasswordEncoder encoder = mock(PasswordEncoder.class);
		given(users.count()).willReturn(0L);
		given(encoder.encode("admin-local-2026")).willReturn("hash");
		given(groups.findByUuid(any())).willReturn(Optional.of(mock(ServiceGroup.class)));

		SeedFiles files = new SeedFiles(JsonMapper.builder().build());
		int services = files.read().categories().stream().mapToInt((seed) -> seed.services().size()).sum();
		SeedLoader loader = new SeedLoader(properties, users, roles, new CatalogSeeder(groups, forms, catalog),
				encoder, files);
		loader.run(new DefaultApplicationArguments());

		verify(users, times(1)).save(any());
		verify(groups, times(files.read().base().serviceGroups().size())).save(any());
		verify(forms, times(services)).save(any());

		ArgumentCaptor<ServiceRequest> requests = ArgumentCaptor.forClass(ServiceRequest.class);
		verify(catalog, times(services)).create(any(), requests.capture());
		assertThat(requests.getAllValues()).allSatisfy((request) -> {
			assertThat(request.groupId()).isNotNull();
			assertThat(request.forms()).isNotEmpty();
		});
	}

}
