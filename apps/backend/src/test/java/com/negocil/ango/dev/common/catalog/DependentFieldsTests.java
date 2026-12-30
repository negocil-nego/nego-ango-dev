package com.negocil.ango.dev.common.catalog;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.negocil.ango.dev.common.catalog.FormField.Option;
import com.negocil.ango.dev.common.catalog.FormField.SwitchCase;
import com.negocil.ango.dev.common.core.ApiException;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

/** Um campo "operation" que muda com o "service", e uma "reference" que só se preenche depois. */
class DependentFieldsTests {

	private static final FormField SERVICE = field("service", FieldType.SELECT, null,
			List.of(option("fibra"), option("link")), null);

	private static final FormField OPERATION = field("operation", FieldType.SWITCH, "service", null,
			List.of(new SwitchCase("id-fibra", List.of(option("10mb"), option("25mb"))),
					new SwitchCase("id-link", List.of(option("6mb")))));

	private static final FormField REFERENCE = field("reference", FieldType.TEXT, "operation", null, null);

	private static final List<FormField> FIELDS = List.of(SERVICE, OPERATION, REFERENCE);

	@Test
	void acceptsOnlyTheOptionsOfTheChosenService() {
		Map<String, String> values = Map.of("service", "link", "operation", "6mb", "reference", "1");
		assertThat(check(values)).isEqualTo(values);
		assertThat(errors(Map.of("service", "link", "operation", "10mb", "reference", "1")))
			.containsOnlyKeys("operation");
	}

	@Test
	void ignoresFieldsWhoseDependenceIsNotFilled() {
		assertThat(errors(Map.of("reference", "1"))).containsOnlyKeys("service");
		assertThat(errors(Map.of("service", "fibra"))).containsOnlyKeys("operation");
		FormField optional = new FormField("service", "service", "service", FieldType.SELECT, false, null, null,
				SERVICE.options(), null, null);
		FormDefinition form = new FormDefinition("f", "f", List.of(optional, OPERATION, REFERENCE));
		assertThat(FormRules.checkValues(form, Map.of("reference", "1"))).isEmpty();
	}

	@Test
	void refusesDefinitionsThatCannotWork() {
		FormRules.checkFields("f", FIELDS);
		refuses("depois do campo", OPERATION, SERVICE, REFERENCE);
		refuses("de um campo com opções", field("a", FieldType.TEXT, null, null, null),
				field("operation", FieldType.SWITCH, "a", null, OPERATION.cases()));
		refuses("quando se escolhe \"link\"", SERVICE,
				field("operation", FieldType.SWITCH, "service", null, OPERATION.cases().subList(0, 1)));
		refuses("não existe em", field("service", FieldType.SELECT, null, List.of(option("fibra")), null), OPERATION);
		refuses("repete o identificador", SERVICE, new FormField("service", "x", "x", FieldType.TEXT, true, null, null,
				null, null, null));
		refuses("repete a opção", field("a", FieldType.SELECT, null,
				List.of(new Option("1", "A", "a"), new Option("2", "B", "a")), null));
	}

	private static Option option(String value) {
		return new Option("id-" + value, value, value);
	}

	private static FormField field(String key, FieldType type, String dependence, List<Option> options,
			List<SwitchCase> cases) {
		return new FormField(key, key, key, type, true, null, null, options, dependence, cases);
	}

	private static Map<String, String> check(Map<String, String> values) {
		return FormRules.checkValues(new FormDefinition("f", "f", FIELDS), values);
	}

	private static Map<String, String> errors(Map<String, String> values) {
		try {
			check(values);
		}
		catch (ApiException exception) {
			return exception.getFieldErrors();
		}
		throw new AssertionError("Os valores foram aceites");
	}

	private static void refuses(String message, FormField... fields) {
		assertThatThrownBy(() -> FormRules.checkFields("f", List.of(fields))).hasMessageContaining(message);
	}

}
