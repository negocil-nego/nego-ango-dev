import { ProjectList } from "@nego-ango/flow-editor";
import { PageBody } from "@nego-ango/web-core";

export default function EditorPage() {
  return (
    <PageBody>
      <ProjectList basePath="/editor" />
    </PageBody>
  );
}
