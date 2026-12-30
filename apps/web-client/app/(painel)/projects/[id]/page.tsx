import { FlowConnector, ProjectSwitcher } from "@nego-ango/flow-editor";
import { AccountMenu } from "../../_panel/AccountMenu";
import { HomeLink } from "../../_panel/HomeLink";
import { PanelMenu } from "../../_panel/PanelMenu";

export default function FlowPage() {
  return (
    <FlowConnector
      start={
        <>
          <HomeLink compact />
          <PanelMenu />
          <ProjectSwitcher basePath="/projects" />
        </>
      }
      end={<AccountMenu />}
    />
  );
}
