package com.negocil.ango.dev.catalog;

import com.fasterxml.jackson.annotation.JsonProperty;

public enum FieldType {

	@JsonProperty("text")
	TEXT,

	@JsonProperty("number")
	NUMBER,

	@JsonProperty("amount")
	AMOUNT,

	@JsonProperty("select")
	SELECT

}
