package com.negocil.ango.dev.admin.config;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.ApiException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.stream.Stream;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Antes de cada rota de administração, confirma que o cargo de quem pede tem a permissão do {@link Requires}.
 * Uma rota sem essa anotação é recusada a todos, para um esquecimento não abrir uma porta.
 */
@Configuration
class AdminAccess implements WebMvcConfigurer, HandlerInterceptor {

	@Override
	public void addInterceptors(InterceptorRegistry registry) {
		registry.addInterceptor(this).addPathPatterns("/api/admin/**").order(Ordered.HIGHEST_PRECEDENCE);
	}

	@Override
	public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
		if (handler instanceof HandlerMethod method && !isAllowed(method)) {
			throw new ApiException(HttpStatus.FORBIDDEN, "O seu cargo não tem permissão para isto.");
		}
		return true;
	}

	private static boolean isAllowed(HandlerMethod method) {
		Requires requires = method.getMethodAnnotation(Requires.class);
		User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
		return requires != null && Stream.of(requires.value()).anyMatch(user::can);
	}

}
