import { ProjectSettings } from "@nego-ango/flow-editor";
import { DetailPage } from "../../../_panel/DetailPage";

export default function SettingsPage() {
  return (
    <DetailPage>
      <ProjectSettings basePath="/dashboard" />
    </DetailPage>
  );
}
