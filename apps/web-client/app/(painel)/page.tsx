import { ProjectList } from "@nego-ango/flow-editor";
import { PageBody } from "@nego-ango/web-core";

export default function ProjectsPage() {
  return (
    <PageBody>
      <ProjectList basePath="/projectos" />
    </PageBody>
  );
}
