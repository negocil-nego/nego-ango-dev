import { useState } from "react";
import type { NegoAngoError } from "../client/index.js";
import { Header } from "../components/Header.js";
import type { Project, Service, ServiceForm, Submission, SubmissionInput } from "../types.js";
import { FormChoice } from "./FormChoice.js";
import { FormView } from "./FormView.js";
import { ServiceList } from "./ServiceList.js";
import { Submitted } from "./Submitted.js";

export interface ScreensProps {
  project: Project;
  /** Completa os logótipos com caminho relativo, como "/logos/ande.png". */
  baseUrl?: string;
  onSubmit: (input: SubmissionInput, idempotencyKey: string) => Promise<Submission>;
  onSubmitted?: (submission: Submission) => void;
  onError?: (error: NegoAngoError) => void;
}

/** Decide que tela aparece: serviços, tipo de pedido, formulário ou confirmação. */
export function Screens({ project, baseUrl, onSubmit, onSubmitted, onError }: ScreensProps) {
  const [service, setService] = useState<Service | null>(null);
  const [form, setForm] = useState<ServiceForm | null>(null);
  const [submitted, setSubmitted] = useState(false);

  function chooseService(next: Service | null) {
    setService(next);
    setForm(next?.forms.length === 1 ? next.forms[0]! : null);
    setSubmitted(false);
  }

  function goBack() {
    if (form && service && service.forms.length > 1) setForm(null);
    else chooseService(null);
  }

  if (submitted) return <Submitted onRestart={() => chooseService(null)} />;

  if (service && form) {
    return (
      <>
        <Header service={service} subtitle={form.name} baseUrl={baseUrl} onBack={goBack} />
        <FormView
          key={`${service.id}:${form.id}`}
          form={form}
          testMode={service.testMode !== false}
          onSubmit={(values, idempotencyKey) =>
            onSubmit({ serviceId: service.id, formId: form.id, values }, idempotencyKey)
          }
          onDone={(submission) => {
            setSubmitted(true);
            onSubmitted?.(submission);
          }}
          onError={onError}
        />
      </>
    );
  }

  if (service) {
    return <FormChoice service={service} baseUrl={baseUrl} onBack={goBack} onChoose={setForm} />;
  }

  return <ServiceList project={project} baseUrl={baseUrl} onChoose={chooseService} />;
}
