package com.negocil.ango.dev.common.webhook;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.assertj.core.api.Assertions.assertThatNoException;

import com.negocil.ango.dev.common.config.AngoProperties;
import com.negocil.ango.dev.common.core.ApiException;
import java.net.InetAddress;
import java.net.UnknownHostException;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class WebhookUrlPolicyTests {

	private final WebhookUrlPolicy policy = new WebhookUrlPolicy(
			new AngoProperties(null, null, new AngoProperties.Webhooks(false, Duration.ofSeconds(1)), null, null));

	@ParameterizedTest
	@CsvSource({ "127.0.0.1,true", "10.0.0.5,true", "192.168.1.1,true", "169.254.169.254,true", "100.64.1.1,true",
			"0.0.0.0,true", "::1,true", "fd00::1,true", "::ffff:10.0.0.1,true", "64:ff9b::a00:1,true",
			"8.8.8.8,false", "2001:4860:4860::8888,false" })
	void recognisesInternalAddresses(String address, boolean internal) throws UnknownHostException {
		assertThat(WebhookUrlPolicy.isInternal(InetAddress.getByName(address))).isEqualTo(internal);
	}

	@ParameterizedTest
	@ValueSource(strings = { "http://example.com", "ftp://example.com", "https://", "https://a:b@example.com", "x y" })
	void refusesUnsafeUrls(String url) {
		assertThatExceptionOfType(ApiException.class).isThrownBy(() -> policy.checkFormat(url));
	}

	@Test
	void acceptsHttps() {
		assertThatNoException().isThrownBy(() -> policy.checkFormat("https://example.com/webhook"));
		assertThatExceptionOfType(UnknownHostException.class).isThrownBy(() -> policy.checkDestination("localhost"));
	}

}
