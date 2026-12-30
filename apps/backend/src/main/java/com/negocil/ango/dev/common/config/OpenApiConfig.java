package com.negocil.ango.dev.common.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

	@Bean
	OpenAPI openApi() {
		return new OpenAPI().info(new Info().title("Nego Ango Dev")
			.version("v1")
			.description("Rotas que não exigem início de sessão: registo, entrada e as rotas usadas pelos SDKs."));
	}

}
