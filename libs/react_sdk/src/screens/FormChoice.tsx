import { Header } from "../components/Header.js";
import { useStyles } from "../styles/index.js";
import type { Service, ServiceForm } from "../types.js";

interface FormChoiceProps {
  service: Service;
  baseUrl?: string;
  onBack: () => void;
  onChoose: (form: ServiceForm) => void;
}

/** Escolha do tipo de pedido, quando o serviço não tem exactamente um formulário. */
export function FormChoice({ service, baseUrl, onBack, onChoose }: FormChoiceProps) {
  const styles = useStyles();
  return (
    <>
      <Header
        service={service}
        subtitle={
          service.forms.length === 0
            ? "Este serviço ainda não tem formulários."
            : "Escolha o tipo de pedido."
        }
        baseUrl={baseUrl}
        onBack={onBack}
      />
      <div style={styles.grid}>
        {service.forms.map((item) => (
          <button key={item.id} type="button" style={styles.card} onClick={() => onChoose(item)}>
            {item.name}
          </button>
        ))}
      </div>
    </>
  );
}
