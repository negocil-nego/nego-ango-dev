import { FlowConnector, ProjectSwitcher } from "@nego-ango/flow-editor";
import { AccountMenu } from "../../_panel/AccountMenu";
import { PanelMenu } from "../../_panel/PanelMenu";

export default function FlowPage() {
  return (
    <FlowConnector
      start={
        <>
          <PanelMenu />
          <ProjectSwitcher basePath="/projects" />
        </>
      }
      end={<AccountMenu />}
    />
  );
}
