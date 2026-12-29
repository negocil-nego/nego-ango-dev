package com.negocil.ango.dev.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import com.negocil.ango.dev.auth.UserRepository;
import com.negocil.ango.dev.catalog.FormTemplate;
import com.negocil.ango.dev.catalog.FormTemplateRepository;
import com.negocil.ango.dev.catalog.PlatformCatalog;
import com.negocil.ango.dev.catalog.ServiceGroupRepository;
import com.negocil.ango.dev.catalog.ServiceRequest;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.security.crypto.password.PasswordEncoder;
import tools.jackson.databind.json.JsonMapper;

class SeedLoaderTests {

	@Test
	void loadsNegoSeedWithAutoIds() throws Exception {
		AngoProperties properties = new AngoProperties(new AngoProperties.Jwt("secret", Duration.ofHours(1)),
				new AngoProperties.Seed(true, "admin-local-2026"),
				new AngoProperties.Webhooks(false, Duration.ofSeconds(5)),
				new AngoProperties.Limits(10, 60),
				new AngoProperties.Firebase("project"));
		UserRepository users = mock(UserRepository.class);
		ServiceGroupRepository groups = mock(ServiceGroupRepository.class);
		FormTemplateRepository forms = mock(FormTemplateRepository.class);
		PlatformCatalog catalog = mock(PlatformCatalog.class);
		PasswordEncoder encoder = mock(PasswordEncoder.class);
		given(users.count()).willReturn(0L);
		given(encoder.encode("admin-local-2026")).willReturn("hash");
		given(forms.save(any(FormTemplate.class))).willAnswer((invocation) -> invocation.getArgument(0));

		SeedLoader loader = new SeedLoader(properties, users, new CatalogSeeder(groups, forms, catalog),
				encoder, JsonMapper.builder().build());
		loader.run(new DefaultApplicationArguments());

		verify(users, times(1)).save(any());
		verify(groups, times(5)).save(any());
		verify(forms, times(3)).save(any());

		ArgumentCaptor<ServiceRequest> requests = ArgumentCaptor.forClass(ServiceRequest.class);
		verify(catalog, times(13)).create(any(), requests.capture());
		assertThat(requests.getAllValues()).allSatisfy((request) -> {
			assertThat(request.groupId()).isNotNull();
			assertThat(request.forms()).isNotEmpty();
		});
	}

}
