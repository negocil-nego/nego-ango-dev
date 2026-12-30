package com.negocil.ango.dev.common;

import com.negocil.ango.dev.common.document.FileStorage;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.boot.test.context.TestComponent;
import org.springframework.context.annotation.Primary;

/** Substitui o Firebase nos testes. */
@TestComponent
@Primary
public class InMemoryStorage implements FileStorage {

	public final Map<String, byte[]> files = new ConcurrentHashMap<>();

	@Override
	public void write(String key, String contentType, byte[] content) {
		files.put(key, content);
	}

	@Override
	public byte[] read(String key) {
		return files.get(key);
	}

	@Override
	public void delete(String key) {
		files.remove(key);
	}

}
