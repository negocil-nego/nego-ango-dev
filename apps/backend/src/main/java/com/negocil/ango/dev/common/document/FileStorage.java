package com.negocil.ango.dev.common.document;

/** Onde o conteúdo dos ficheiros fica guardado. O resto do código não sabe que serviço é usado. */
public interface FileStorage {

	void write(String key, String contentType, byte[] content);

	byte[] read(String key);

	/** Não falha se o ficheiro já não existir. */
	void delete(String key);

}
