package com.negocil.ango.dev.client;

import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.util.HexFormat;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/** Imita o sistema de um cliente, que recebe os webhooks. */
class ClientSystem implements AutoCloseable {

	record Received(String signature, String body) {

		/** Refaz a assinatura com o segredo, como o sistema do cliente tem de fazer. */
		String expectedSignature(String secret) {
			String time = signature.split(",")[0];
			try {
				Mac mac = Mac.getInstance("HmacSHA256");
				mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
				byte[] hash = mac.doFinal((time.substring(2) + "." + body).getBytes(StandardCharsets.UTF_8));
				return time + ",v1=" + HexFormat.of().formatHex(hash);
			}
			catch (GeneralSecurityException ex) {
				throw new IllegalStateException(ex);
			}
		}

	}

	final List<Received> received = new CopyOnWriteArrayList<>();

	/** Quantos pedidos o sistema do cliente recusa antes de aceitar. */
	final AtomicInteger failures = new AtomicInteger();

	private final HttpServer server;

	ClientSystem() throws IOException {
		server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
		server.createContext("/", (exchange) -> {
			received.add(new Received(exchange.getRequestHeaders().getFirst("X-Nego-Signature"),
					new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8)));
			exchange.sendResponseHeaders((failures.getAndDecrement() > 0) ? 500 : 204, -1);
			exchange.close();
		});
		server.start();
	}

	String webhookUrl() {
		return "http://127.0.0.1:" + server.getAddress().getPort() + "/webhook";
	}

	@Override
	public void close() {
		server.stop(0);
	}

}
