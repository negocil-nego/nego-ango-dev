package com.negocil.ango.dev.admin.config;

import com.negocil.ango.dev.common.config.AccountLimits;
import com.negocil.ango.dev.common.config.AngoProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** O limite das rotas onde o administrador responde aos documentos. */
@Configuration
class AdminLimits implements WebMvcConfigurer {

	private final AccountLimits accounts;

	private final AngoProperties.Limits limits;

	AdminLimits(AccountLimits accounts, AngoProperties properties) {
		this.accounts = accounts;
		this.limits = properties.limits();
	}

	@Override
	public void addInterceptors(InterceptorRegistry registry) {
		registry.addInterceptor(accounts.perMinute("documents", limits.documentsPerMinute()))
			.addPathPatterns("/api/admin/profiles/**", "/api/admin/contracts/**", "/api/admin/projects/*");
	}

}
