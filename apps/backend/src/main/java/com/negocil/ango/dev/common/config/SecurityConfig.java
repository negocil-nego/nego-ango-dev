package com.negocil.ango.dev.common.config;

import com.negocil.ango.dev.common.auth.CurrentUserConverter;
import com.negocil.ango.dev.common.auth.Permission;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.nio.charset.StandardCharsets;
import java.util.List;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

	@Bean
	SecurityFilterChain securityFilterChain(HttpSecurity http, CurrentUserConverter converter) throws Exception {
		return http
			// Sem cookies nem sessões, o CSRF não se aplica: o token vai no cabeçalho.
			.csrf((csrf) -> csrf.disable())
			.sessionManagement((session) -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
			.cors(Customizer.withDefaults())
			.authorizeHttpRequests((requests) -> requests
				// A permissão de cada rota de administração está no @Requires, que o AdminAccess verifica.
				.requestMatchers("/api/admin/**").hasRole("ADMIN")
				// O editor do painel usa as rotas de cliente, por isso um administrador precisa dessa permissão.
				.requestMatchers("/api/client/**").hasAnyAuthority("ROLE_CLIENT", Permission.EDITOR_USE.name())
				.requestMatchers("/api/d/**", "/api/me").hasAnyRole("ADMIN", "CLIENT")
				// As rotas públicas verificam a chave e a senha do projecto no SdkController.
				.requestMatchers("/api/public/**", "/api/auth/**").permitAll()
				.requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()
				.requestMatchers("/logos/**", "/actuator/health/**", "/error").permitAll()
				.anyRequest().denyAll())
			.oauth2ResourceServer((server) -> server.jwt((jwt) -> jwt.jwtAuthenticationConverter(converter)))
			.build();
	}

	/** Os SDKs correm em qualquer site, por isso só as rotas públicas aceitam outras origens. */
	@Bean
	CorsConfigurationSource corsConfigurationSource() {
		CorsConfiguration sdk = new CorsConfiguration();
		sdk.setAllowedOrigins(List.of("*"));
		sdk.setAllowedMethods(List.of("GET", "POST"));
		sdk.setAllowedHeaders(List.of("Content-Type", "Idempotency-Key", "X-Api-Key", "X-Api-Password"));
		sdk.setMaxAge(3600L);
		UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
		source.registerCorsConfiguration("/api/public/**", sdk);
		// O Flutter na web lê as imagens com pedidos sujeitos a CORS.
		source.registerCorsConfiguration("/logos/**", sdk);
		return source;
	}

	@Bean
	PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}

	@Bean
	JwtEncoder jwtEncoder(AngoProperties properties) {
		return new NimbusJwtEncoder(new ImmutableSecret<>(key(properties)));
	}

	@Bean
	JwtDecoder jwtDecoder(AngoProperties properties) {
		return NimbusJwtDecoder.withSecretKey(key(properties)).macAlgorithm(MacAlgorithm.HS256).build();
	}

	private SecretKey key(AngoProperties properties) {
		byte[] secret = properties.jwt().secret().getBytes(StandardCharsets.UTF_8);
		if (secret.length < 32) {
			throw new IllegalStateException("ANGO_JWT_SECRET precisa de pelo menos 32 caracteres.");
		}
		return new SecretKeySpec(secret, "HmacSHA256");
	}

}
