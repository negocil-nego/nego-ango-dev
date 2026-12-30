package com.negocil.ango.dev.config;

import com.negocil.ango.dev.auth.User;
import com.negocil.ango.dev.common.RateLimiter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Limita os pedidos por minuto de cada conta em todas as rotas dos documentos. Trava quem tente
 * descobrir links curtos por tentativas ou encher o armazenamento.
 */
@Configuration
public class DocumentLimits implements WebMvcConfigurer {

	private final RateLimiter rateLimiter;

	private final AngoProperties.Limits limits;

	public DocumentLimits(RateLimiter rateLimiter, AngoProperties properties) {
		this.rateLimiter = rateLimiter;
		this.limits = properties.limits();
	}

	@Override
	public void addInterceptors(InterceptorRegistry registry) {
		registry.addInterceptor(limit("upload", limits.uploadsPerMinute())).addPathPatterns("/api/client/documents");
		registry.addInterceptor(limit("open", limits.opensPerMinute())).addPathPatterns("/api/d/**");
		registry.addInterceptor(limit("documents", limits.documentsPerMinute()))
			.addPathPatterns("/api/client/profile", "/api/client/contracts/**", "/api/admin/profiles/**",
					"/api/admin/contracts/**");
	}

	private HandlerInterceptor limit(String name, int perMinute) {
		return new HandlerInterceptor() {
			@Override
			public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
				User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
				rateLimiter.check(name + ":" + user.getUuid(), perMinute);
				return true;
			}
		};
	}

}
