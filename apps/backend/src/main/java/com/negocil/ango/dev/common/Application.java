package com.negocil.ango.dev.common;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.AutoConfigurationPackage;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Arranca o backend. Procura o código em toda a pasta dev, e não só em common, por isso encontra as pastas
 * admin e client que existirem.
 */
@SpringBootApplication(scanBasePackages = Application.ROOT)
@AutoConfigurationPackage(basePackages = Application.ROOT)
@ConfigurationPropertiesScan(Application.ROOT)
@EnableScheduling
public class Application {

	static final String ROOT = "com.negocil.ango.dev";

	public static void main(String[] args) {
		SpringApplication.run(Application.class, args);
	}
}
