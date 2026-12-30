package com.negocil.ango.dev.common.webhook;

import com.negocil.ango.dev.common.config.AngoProperties;
import com.negocil.ango.dev.common.core.ApiException;
import java.net.Inet6Address;
import java.net.InetAddress;
import java.net.URI;
import java.net.UnknownHostException;
import java.util.Map;
import org.springframework.stereotype.Component;

/**
 * O endereço do webhook é escolhido pelo cliente. Sem esta verificação, alguém podia usar
 * o backend para chegar a serviços internos da rede onde ele corre.
 */
@Component
public class WebhookUrlPolicy {

	private final boolean allowInsecure;

	public WebhookUrlPolicy(AngoProperties properties) {
		this.allowInsecure = properties.webhooks().allowInsecure();
	}

	public void checkFormat(String url) {
		try {
			URI uri = new URI(url);
			boolean scheme = "https".equals(uri.getScheme()) || (allowInsecure && "http".equals(uri.getScheme()));
			if (scheme && uri.getHost() != null && uri.getUserInfo() == null) {
				return;
			}
		}
		catch (java.net.URISyntaxException exception) {
			// Tratado abaixo, com a mesma mensagem.
		}
		throw ApiException.invalid(Map.of("webhookUrl", "Indique um endereço https:// válido."));
	}

	/** Verificado a cada envio, porque o nome pode passar a apontar para outro endereço. */
	void checkDestination(String host) throws UnknownHostException {
		if (allowInsecure) {
			return;
		}
		for (InetAddress address : InetAddress.getAllByName(host)) {
			if (isInternal(address)) {
				throw new UnknownHostException("o endereço pertence a uma rede interna");
			}
		}
	}

	static boolean isInternal(InetAddress address) {
		if (address.isAnyLocalAddress() || address.isLoopbackAddress() || address.isLinkLocalAddress()
				|| address.isSiteLocalAddress() || address.isMulticastAddress()) {
			return true;
		}
		byte[] bytes = address.getAddress();
		if (address instanceof Inet6Address) {
			// fc00::/7, a rede privada do IPv6, e 64:ff9b::/96, que esconde endereços IPv4.
			return (bytes[0] & 0xfe) == 0xfc || (bytes[0] == 0 && bytes[1] == 0x64);
		}
		int first = bytes[0] & 0xff;
		int second = bytes[1] & 0xff;
		// 0.0.0.0/8 e 100.64.0.0/10, usada dentro de redes de fornecedores.
		return first == 0 || (first == 100 && second >= 64 && second < 128);
	}

}
