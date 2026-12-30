import { useStyles } from "../styles/index.js";
import type { Service } from "../types.js";

function logoUrl(logo: string, baseUrl = ""): string {
  return logo.startsWith("/") ? baseUrl.replace(/\/+$/, "") + logo : logo;
}

interface ServiceLogoProps {
  service: Service;
  baseUrl?: string;
  /** Tamanho dos cartões, onde o logótipo fica sozinho na linha. */
  large?: boolean;
}

export function ServiceLogo({ service, baseUrl, large = false }: ServiceLogoProps) {
  const styles = useStyles();
  if (!service.logo) return null;
  return (
    <span style={large ? styles.largeLogo : styles.logo}>
      <img src={logoUrl(service.logo, baseUrl)} alt="" style={styles.logoImage} />
    </span>
  );
}
