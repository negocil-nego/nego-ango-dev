import { useState } from "react";
import { ServiceLogo } from "../components/ServiceLogo.js";
import { searchServices } from "../search.js";
import { useStyles } from "../styles/index.js";
import type { Project, Service } from "../types.js";

interface ServiceListProps {
  project: Project;
  baseUrl?: string;
  onChoose: (service: Service) => void;
}

/** Primeira tela: a pesquisa e os serviços, separados por grupo. */
export function ServiceList({ project, baseUrl, onChoose }: ServiceListProps) {
  const styles = useStyles();
  const [search, setSearch] = useState("");
  const groups = searchServices(project.groups, search);
  if (project.groups.every((group) => group.services.length === 0)) {
    return <p>Este projecto ainda não tem serviços.</p>;
  }

  return (
    <>
      <h3 style={styles.title}>Serviços</h3>
      <input
        type="search"
        aria-label="Pesquisar serviços"
        placeholder="Pesquisar serviços"
        autoComplete="off"
        value={search}
        style={styles.search}
        onChange={(event) => setSearch(event.target.value)}
      />
      {groups.length === 0 && (
        <p role="status" style={styles.empty}>
          Nenhum serviço encontrado.
        </p>
      )}
      {groups.map((group) => (
        <section key={group.id} aria-label={group.name} style={styles.group}>
          <h4 style={styles.groupName}>{group.name}</h4>
          <div style={styles.grid}>
            {group.services.map((item) => (
              <button
                key={item.id}
                type="button"
                title={item.name}
                style={styles.serviceCard}
                onClick={() => onChoose(item)}
              >
                <ServiceLogo service={item} baseUrl={baseUrl} large />
                <span style={styles.serviceName}>{item.name}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
