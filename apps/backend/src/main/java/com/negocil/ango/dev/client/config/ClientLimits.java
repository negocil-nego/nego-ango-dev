package com.negocil.ango.dev.client.config;

import com.negocil.ango.dev.common.config.AccountLimits;
import com.negocil.ango.dev.common.config.AngoProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Trava quem tente encher o armazenamento ou repetir pedidos nas rotas dos documentos. */
@Configuration
class ClientLimits implements WebMvcConfigurer {

	private final AccountLimits accounts;

	private final AngoProperties.Limits limits;

	ClientLimits(AccountLimits accounts, AngoProperties properties) {
		this.accounts = accounts;
		this.limits = properties.limits();
	}

	@Override
	public void addInterceptors(InterceptorRegistry registry) {
		registry.addInterceptor(accounts.perMinute("upload", limits.uploadsPerMinute()))
			.addPathPatterns("/api/client/documents");
		registry.addInterceptor(accounts.perMinute("documents", limits.documentsPerMinute()))
			.addPathPatterns("/api/client/profile", "/api/client/contracts/**");
	}

}
