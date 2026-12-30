package com.negocil.ango.dev.common.document;

import com.negocil.ango.dev.common.config.AccountLimits;
import com.negocil.ango.dev.common.config.AngoProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Trava quem tente descobrir links curtos por tentativas. */
@Configuration
class DocumentLimits implements WebMvcConfigurer {

	private final AccountLimits accounts;

	private final AngoProperties.Limits limits;

	DocumentLimits(AccountLimits accounts, AngoProperties properties) {
		this.accounts = accounts;
		this.limits = properties.limits();
	}

	@Override
	public void addInterceptors(InterceptorRegistry registry) {
		registry.addInterceptor(accounts.perMinute("open", limits.opensPerMinute())).addPathPatterns("/api/d/**");
	}

}
