import { ServiceLogo } from "../components/ServiceLogo.js";
import { useStyles } from "../styles/index.js";
import type { Project, Service } from "../types.js";

interface ServiceListProps {
  project: Project;
  baseUrl?: string;
  onChoose: (service: Service) => void;
}

/** Primeira tela: os serviços, separados por grupo. */
export function ServiceList({ project, baseUrl, onChoose }: ServiceListProps) {
  const styles = useStyles();
  const groups = project.groups.filter((group) => group.services.length > 0);
  if (groups.length === 0) return <p>Este projecto ainda não tem serviços.</p>;

  return (
    <>
      <h3 style={styles.title}>O que pretende fazer?</h3>
      <p style={styles.subtitle}>Escolha um serviço para preencher o pedido.</p>
      {groups.map((group) => (
        <section key={group.id} aria-label={group.name} style={styles.group}>
          <h4 style={styles.groupName}>{group.name}</h4>
          <div style={styles.grid}>
            {group.services.map((item) => (
              <button
                key={item.id}
                type="button"
                style={styles.card}
                onClick={() => onChoose(item)}
              >
                <ServiceLogo service={item} baseUrl={baseUrl} />
                {item.name}
              </button>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
