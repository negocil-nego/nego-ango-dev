import { useStyles } from "../styles/index.js";
import type { Service } from "../types.js";

function logoUrl(logo: string, baseUrl = ""): string {
  return logo.startsWith("/") ? baseUrl.replace(/\/+$/, "") + logo : logo;
}

export function ServiceLogo({ service, baseUrl }: { service: Service; baseUrl?: string }) {
  const styles = useStyles();
  if (!service.logo) return null;
  return (
    <span style={styles.logo}>
      <img src={logoUrl(service.logo, baseUrl)} alt="" style={styles.logoImage} />
    </span>
  );
}
