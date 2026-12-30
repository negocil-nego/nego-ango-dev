package com.negocil.ango.dev.common.config;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.RateLimiter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * Cria os limites de pedidos por minuto de cada conta. Cada pasta aplica-os às suas rotas, em DocumentLimits,
 * ClientLimits e AdminLimits. O mesmo nome partilha a mesma contagem.
 */
@Component
public class AccountLimits {

	private final RateLimiter rateLimiter;

	AccountLimits(RateLimiter rateLimiter) {
		this.rateLimiter = rateLimiter;
	}

	public HandlerInterceptor perMinute(String name, int perMinute) {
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
