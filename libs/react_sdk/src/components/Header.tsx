import { useStyles } from "../styles/index.js";
import type { Service } from "../types.js";
import { ServiceLogo } from "./ServiceLogo.js";

interface HeaderProps {
  service: Service;
  subtitle: string;
  baseUrl?: string;
  onBack: () => void;
}

export function Header({ service, subtitle, baseUrl, onBack }: HeaderProps) {
  const styles = useStyles();
  return (
    <>
      <button type="button" style={styles.back} onClick={onBack}>
        <span aria-hidden>‹ </span>Voltar
      </button>
      <div style={styles.heading}>
        <ServiceLogo service={service} baseUrl={baseUrl} />
        <div>
          <h3 style={styles.title}>{service.name}</h3>
          <p style={styles.subtitle}>{subtitle}</p>
        </div>
      </div>
    </>
  );
}
