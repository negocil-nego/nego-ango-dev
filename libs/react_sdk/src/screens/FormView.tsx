import { useId } from "react";
import { Field } from "../components/Field.js";
import { useFormSubmission } from "../hooks/useFormSubmission.js";
import type { FormSubmissionOptions } from "../hooks/useFormSubmission.js";
import { useStyles } from "../styles/index.js";

/** O formulário de um tipo de pedido. */
export function FormView(props: FormSubmissionOptions) {
  const styles = useStyles();
  const idPrefix = useId();
  const { values, states, errors, failure, sending, change, submit } = useFormSubmission(props);

  return (
    <form onSubmit={submit} noValidate>
      {props.form.fields.map((field) => (
        <Field
          key={field.id}
          id={`${idPrefix}-${field.key}`}
          field={field}
          state={states.get(field.id)!}
          value={values[field.key] ?? ""}
          error={errors[field.key]}
          disabled={sending}
          onChange={(value) => change(field.key, value)}
        />
      ))}
      {failure && (
        <p role="alert" style={styles.error}>
          {failure}
        </p>
      )}
      <button type="submit" style={styles.primary} disabled={sending}>
        {sending ? "A enviar…" : "Enviar"}
      </button>
    </form>
  );
}
