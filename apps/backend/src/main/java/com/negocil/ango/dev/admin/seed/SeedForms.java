package com.negocil.ango.dev.admin.seed;

import com.negocil.ango.dev.common.catalog.FormDefinition;
import com.negocil.ango.dev.common.catalog.FormField;
import com.negocil.ango.dev.common.catalog.FormRules;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Junta os campos (forms-input) aos formulários de um ficheiro de seed. */
final class SeedForms {

	private SeedForms() {
	}

	/** Os formulários, pelo número que têm no ficheiro. */
	static Map<Integer, FormDefinition> read(Seed seed) {
		Map<Integer, Seed.SeedForm> forms = SeedNumbers.number(seed.forms(), Seed.SeedForm::id);
		seed.inputs().forEach((input) -> SeedNumbers.find(forms, input.formId(), "formId"));

		Map<Integer, FormDefinition> definitions = new LinkedHashMap<>();
		forms.forEach((id, form) -> {
			List<FormField> fields = seed.inputs()
				.stream()
				.filter((input) -> input.formId() == id)
				.sorted(Comparator.comparingInt(Seed.SeedInput::order))
				.map(SeedForms::field)
				.toList();
			FormRules.checkFields(form.name(), fields);
			definitions.put(id, new FormDefinition(form.uuid().toString(), form.name(), fields));
		});
		return definitions;
	}

	private static FormField field(Seed.SeedInput input) {
		String dependence = (input.dependenceFormId() != null) ? input.dependenceFormId().toString() : null;
		return new FormField(input.uuid().toString(), input.name(), input.key(), input.type(), input.required(),
				input.value(), input.helpText(), options(input.options()), dependence,
				input.cases()
					.stream()
					.map((item) -> new FormField.SwitchCase(item.optionId().toString(), options(item.options())))
					.toList());
	}

	private static List<FormField.Option> options(List<Seed.SeedOption> options) {
		return options.stream()
			.map((option) -> new FormField.Option(option.uuid().toString(), option.name(), option.value()))
			.toList();
	}

}
