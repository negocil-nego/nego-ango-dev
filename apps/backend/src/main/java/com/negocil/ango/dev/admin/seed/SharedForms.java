package com.negocil.ango.dev.admin.seed;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Os formulários do nego-seed.json com "key", que os ficheiros das categorias reutilizam com "formKey". */
final class SharedForms {

	private final Map<String, Seed.SeedForm> forms = new HashMap<>();

	private final Map<String, List<Seed.SeedInput>> inputs = new HashMap<>();

	SharedForms(Seed base) {
		SeedNumbers.number(base.forms(), Seed.SeedForm::id).forEach((number, form) -> {
			if (form.key() == null) {
				return;
			}
			if (forms.put(form.key(), form) != null) {
				throw new IllegalArgumentException("A key %s está repetida.".formatted(form.key()));
			}
			inputs.put(form.key(), base.inputs().stream().filter((input) -> input.formId() == number).toList());
		});
	}

	/** O mesmo ficheiro, com cada "formKey" trocado pelo formulário partilhado e pelos seus campos. */
	Seed expand(Seed seed) {
		List<Seed.SeedForm> allForms = new ArrayList<>();
		List<Seed.SeedInput> allInputs = new ArrayList<>(seed.inputs());
		SeedNumbers.number(seed.forms(), Seed.SeedForm::id).forEach((number, form) -> {
			if (form.formKey() == null) {
				allForms.add(form);
				return;
			}
			if (seed.inputs().stream().anyMatch((input) -> input.formId() == number)) {
				throw new IllegalArgumentException(
						"O formulário %s é partilhado. Os seus campos mudam-se no nego-seed.json.".formatted(form.formKey()));
			}
			allForms.add(find(form.formKey()).withId(form.id()));
			inputs.get(form.formKey()).forEach((input) -> allInputs.add(input.withFormId(number)));
		});
		return new Seed(seed.users(), seed.serviceGroups(), seed.services(), allForms, allInputs);
	}

	private Seed.SeedForm find(String key) {
		Seed.SeedForm form = forms.get(key);
		if (form == null) {
			throw new IllegalArgumentException("O formKey %s não existe no nego-seed.json.".formatted(key));
		}
		return form;
	}

}
