import type { ProjectFile } from "@nego-ango/web-core";
import { formatDate } from "@nego-ango/web-core";
import { Card } from "../../_ui/card";
import { Facts } from "./facts";

export function ProjectInfo({ project }: { project: ProjectFile }) {
  const services = project.groups.reduce((sum, group) => sum + group.services.length, 0);
  return (
    <Card>
      <h1 className="text-2xl font-semibold tracking-tight">{project.name}</h1>
      <p className="mb-5 mt-1 text-sm text-muted">{project.description || "Sem descrição"}</p>
      <Facts
        items={[
          ["Criado em", formatDate(project.createdAt)],
          ["Versão publicada", project.publishedVersion ?? "Nenhuma"],
          ["Última publicação", project.publishedAt && formatDate(project.publishedAt)],
          ["Serviços", services],
          ["Webhook", project.webhookUrl],
          ["Backend próprio", project.baseUrl],
        ]}
      />
    </Card>
  );
}
