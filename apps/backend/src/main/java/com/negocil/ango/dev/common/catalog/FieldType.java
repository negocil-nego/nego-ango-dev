package com.negocil.ango.dev.common.catalog;

import com.fasterxml.jackson.annotation.JsonProperty;

public enum FieldType {

	@JsonProperty("text")
	TEXT,

	@JsonProperty("number")
	NUMBER,

	@JsonProperty("amount")
	AMOUNT,

	@JsonProperty("select")
	SELECT,

	/** Uma lista cujas opções mudam com a escolha feita no campo de que depende. */
	@JsonProperty("switch")
	SWITCH

}
